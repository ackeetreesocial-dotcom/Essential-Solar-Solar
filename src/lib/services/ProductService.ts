import { db, cleanUndefined } from '../../firebase';
import {
  collection,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
  updateDoc,
  setDoc,
  getDoc,
} from 'firebase/firestore';
import { Product, Order, Customer, InventoryLevel } from '../../types';
import { logActivity } from '../audit';
import { recountAllCollections } from '../collections';
import { createDefaultInventoryLevel } from '../inventory';
import { ACTIVE_ORDER_STATUSES } from '../orderStatus';
import { PRODUCTS } from '../../data';

export interface CascadeReport {
  success: boolean;
  blocked: boolean;
  message: string;
  activeOrders?: string[];
  inventoryDeleted?: number;
  collectionsRemoved?: number;
}

export class ProductService {
  static async createProduct(product: Product, userEmail: string = 'system@essentialsolar.jm'): Promise<void> {
    try {
      const cleanProd = cleanUndefined(product);
      cleanProd.updatedAt = new Date().toISOString();
      const batch = writeBatch(db);

      batch.set(doc(db, 'products', product.id), cleanProd);

      const hasVariants = Boolean(product.variants && product.variants.length > 0);
      if (hasVariants) {
        for (const variant of product.variants!) {
          const level = createDefaultInventoryLevel({
            productId: product.id,
            variantId: variant.id,
            quantityOnHand: variant.inventory ?? 0,
            sku: variant.sku,
          });
          batch.set(doc(db, 'inventory_levels', level.id), cleanUndefined(level));
        }
      } else {
        const level = createDefaultInventoryLevel({
          productId: product.id,
          quantityOnHand: product.inventory ?? (product.inStock ? 50 : 0),
          sku: product.sku,
          barcode: product.barcode,
        });
        batch.set(doc(db, 'inventory_levels', level.id), cleanUndefined(level));
      }

      if (product.collections && product.collections.length > 0) {
        product.collections.forEach((collId, idx) => {
          const linkId = `${collId}_${product.id}`;
          batch.set(doc(db, 'collection_products', linkId), {
            id: linkId,
            collection_id: collId,
            product_id: product.id,
            position: idx,
          });
        });
      }

      await batch.commit();
      await recountAllCollections();
      await logActivity(`Product "${product.name}" created by ${userEmail}.`);
    } catch (error) {
      console.error('Failed to create product and inventory config:', error);
      throw error;
    }
  }

  static async deleteProduct(productId: string, userEmail: string = 'system@essentialsolar.jm'): Promise<CascadeReport> {
    try {
      const activeOrdersQuery = query(
        collection(db, 'orders'),
        where('status', 'in', ACTIVE_ORDER_STATUSES)
      );
      const ordersSnap = await getDocs(activeOrdersQuery);

      const activeOrdersContainingProduct: string[] = [];
      ordersSnap.forEach((docSnap) => {
        const orderData = docSnap.data() as Order;
        if (orderData.lineItems?.some((item) => item.productId === productId)) {
          activeOrdersContainingProduct.push(orderData.id);
        }
      });

      if (activeOrdersContainingProduct.length > 0) {
        return {
          success: false,
          blocked: true,
          message: `Cannot delete - Product is in ${activeOrdersContainingProduct.length} active orders: ${activeOrdersContainingProduct.map((id) => '#' + id).join(', ')}`,
          activeOrders: activeOrdersContainingProduct,
        };
      }

      const [levelsSnap, linksSnap, wishlistCustomersSnap] = await Promise.all([
        getDocs(query(collection(db, 'inventory_levels'), where('productId', '==', productId))),
        getDocs(query(collection(db, 'collection_products'), where('product_id', '==', productId))),
        getDocs(query(collection(db, 'customers'), where('wishlist', 'array-contains', productId))),
      ]);

      const batch = writeBatch(db);
      batch.delete(doc(db, 'products', productId));

      let inventoryDeletedCount = 0;
      levelsSnap.forEach((docSnap) => {
        batch.delete(doc(db, 'inventory_levels', docSnap.id));
        inventoryDeletedCount++;
      });

      let collectionsRemovedCount = 0;
      linksSnap.forEach((docSnap) => {
        batch.delete(doc(db, 'collection_products', docSnap.id));
        collectionsRemovedCount++;
      });

      wishlistCustomersSnap.forEach((docSnap) => {
        const customer = docSnap.data() as Customer;
        if (customer.wishlist) {
          batch.update(doc(db, 'customers', docSnap.id), {
            wishlist: customer.wishlist.filter((id) => id !== productId),
          });
        }
      });

      await batch.commit();
      await recountAllCollections();

      await logActivity(
        `Product with ID ${productId} deleted by ${userEmail} - cascaded ${inventoryDeletedCount} inventory records, ${collectionsRemovedCount} collection links.`
      );

      return {
        success: true,
        blocked: false,
        message: `Product successfully deleted. Cascaded ${inventoryDeletedCount} inventory records and ${collectionsRemovedCount} collection linkages.`,
        inventoryDeleted: inventoryDeletedCount,
        collectionsRemoved: collectionsRemovedCount,
      };
    } catch (error) {
      console.error('Failed to safely delete product cascade:', error);
      throw error;
    }
  }

  static async updateProduct(
    productId: string,
    patches: Partial<Product>,
    userEmail: string = 'system@essentialsolar.jm'
  ): Promise<void> {
    try {
      const cleanPatches = cleanUndefined(patches);
      cleanPatches.updatedAt = new Date().toISOString();

      const productDocRef = doc(db, 'products', productId);
      const productSnap = await getDoc(productDocRef);
      let existingProduct: Product;

      if (!productSnap.exists()) {
        const seedFallback = PRODUCTS.find((p) => p.id === productId);
        const hasMinimumProductFields =
          typeof cleanPatches.name === 'string' &&
          cleanPatches.name.trim().length > 0 &&
          typeof cleanPatches.price === 'number';

        if (!seedFallback && !hasMinimumProductFields) {
          throw new Error('Product not found in system.');
        }

        const mergedProduct = cleanUndefined({
          ...(seedFallback || {}),
          ...cleanPatches,
          id: productId,
          inStock: cleanPatches.inStock ?? seedFallback?.inStock ?? true,
          updatedAt: cleanPatches.updatedAt,
        }) as Product;

        await setDoc(productDocRef, mergedProduct, { merge: true });
        existingProduct = mergedProduct;
      } else {
        existingProduct = productSnap.data() as Product;
        await updateDoc(productDocRef, cleanPatches);
      }

      const batch = writeBatch(db);
      const levelsSnap = await getDocs(
        query(collection(db, 'inventory_levels'), where('productId', '==', productId))
      );

      const currentLevels = new Map<string, { id: string; data: InventoryLevel }>();
      levelsSnap.forEach((d) => {
        const lvl = d.data() as InventoryLevel;
        currentLevels.set(lvl.variantId || 'simple', { id: d.id, data: lvl });
      });

      const updatedHasVariants =
        patches.variants !== undefined
          ? Boolean(patches.variants && patches.variants.length > 0)
          : Boolean(existingProduct.variants && existingProduct.variants.length > 0);

      const finalVariants =
        patches.variants !== undefined
          ? patches.variants || []
          : existingProduct.variants || [];

      if (updatedHasVariants) {
        if (currentLevels.has('simple')) {
          batch.delete(doc(db, 'inventory_levels', currentLevels.get('simple')!.id));
        }

        const activeVariantIds = new Set(finalVariants.map((v) => v.id));
        currentLevels.forEach((lvlObj, variantId) => {
          if (variantId !== 'simple' && !activeVariantIds.has(variantId)) {
            batch.delete(doc(db, 'inventory_levels', lvlObj.id));
          }
        });

        finalVariants.forEach((variant) => {
          const existing = currentLevels.get(variant.id);
          if (!existing) {
            const newLvl = createDefaultInventoryLevel({
              productId,
              variantId: variant.id,
              quantityOnHand: variant.inventory ?? 0,
              sku: variant.sku,
            });
            batch.set(doc(db, 'inventory_levels', newLvl.id), cleanUndefined(newLvl));
          } else {
            const updates: Partial<InventoryLevel> = {};
            if (variant.sku && variant.sku !== existing.data.sku) {
              updates.sku = variant.sku;
            }
            if (variant.inventory !== undefined && variant.inventory !== existing.data.quantityOnHand) {
              updates.quantityOnHand = variant.inventory;
              updates.quantityAvailable = Math.max(
                0,
                variant.inventory - (existing.data.quantityReserved || 0)
              );
            }
            if (Object.keys(updates).length > 0) {
              updates.updatedAt = new Date().toISOString();
              batch.update(doc(db, 'inventory_levels', existing.id), cleanUndefined(updates));
            }
          }
        });
      } else {
        currentLevels.forEach((lvlObj, variantId) => {
          if (variantId !== 'simple') {
            batch.delete(doc(db, 'inventory_levels', lvlObj.id));
          }
        });

        const simpleLevel = currentLevels.get('simple');
        if (!simpleLevel) {
          const newLvl = createDefaultInventoryLevel({
            productId,
            quantityOnHand: patches.inventory !== undefined ? patches.inventory : (existingProduct.inventory ?? 50),
            sku: patches.sku ?? existingProduct.sku,
            barcode: patches.barcode ?? existingProduct.barcode,
          });
          batch.set(doc(db, 'inventory_levels', newLvl.id), cleanUndefined(newLvl));
        } else {
          const updates: Partial<InventoryLevel> = {};
          if (patches.sku && patches.sku !== simpleLevel.data.sku) {
            updates.sku = patches.sku;
          }
          if (patches.barcode && patches.barcode !== simpleLevel.data.barcode) {
            updates.barcode = patches.barcode;
          }
          if (patches.inventory !== undefined && patches.inventory !== simpleLevel.data.quantityOnHand) {
            updates.quantityOnHand = patches.inventory;
            updates.quantityAvailable = Math.max(
              0,
              patches.inventory - (simpleLevel.data.quantityReserved || 0)
            );
          }
          if (Object.keys(updates).length > 0) {
            updates.updatedAt = new Date().toISOString();
            batch.update(doc(db, 'inventory_levels', simpleLevel.id), cleanUndefined(updates));
          }
        }
      }

      if (patches.collections !== undefined) {
        const linksSnap = await getDocs(
          query(collection(db, 'collection_products'), where('product_id', '==', productId))
        );
        linksSnap.forEach((docSnap) => {
          batch.delete(doc(db, 'collection_products', docSnap.id));
        });

        (patches.collections || []).forEach((collId, idx) => {
          const linkId = `${collId}_${productId}`;
          batch.set(doc(db, 'collection_products', linkId), {
            id: linkId,
            collection_id: collId,
            product_id: productId,
            position: idx,
          });
        });
      }

      await batch.commit();
      await recountAllCollections();

      await logActivity(`Product details for "${patches.name || existingProduct.name}" updated by ${userEmail}.`);
    } catch (error) {
      console.error('Failed to propagate universal update:', error);
      throw error;
    }
  }
}
