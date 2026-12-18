import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '../types';
import { collection, onSnapshot, doc, getDoc, getDocs, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, cleanUndefined, auth } from '../firebase';
import { useAdminAuth } from './AdminAuthContext';
import { ProductService } from '../lib/services/ProductService';
import { showToast } from '../lib/toast';
import { buildInventoryLevelId, createDefaultInventoryLevel } from '../lib/inventory';
import { PRODUCTS, COLLECTIONS } from '../data';

interface ProductContextType {
  products: Product[];
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  removeProduct: (id: string) => Promise<any>;
  resetCatalogToDefaults: () => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

const CATALOG_SEED_MARKER_ID = 'catalog_v2_synced_v1';

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogSeeded, setCatalogSeeded] = useState<boolean>(false);
  const { isAdmin, isManager, loading: authLoading } = useAdminAuth();

  useEffect(() => {
    const productsColl = collection(db, 'products');
    const unsubscribeProducts = onSnapshot(productsColl, (snapshot) => {
      const list: Product[] = [];
      snapshot.forEach(d => {
        list.push({ ...d.data(), id: d.id } as Product);
      });
      setProducts(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'products');
    });

    const markerRef = doc(db, 'settings', CATALOG_SEED_MARKER_ID);
    const unsubscribeMarker = onSnapshot(markerRef, (snap) => {
      setCatalogSeeded(snap.exists());
    }, () => {
      // Transient offline or unauthenticated marker read falls back to local catalog defaults.
    });

    return () => {
      unsubscribeProducts();
      unsubscribeMarker();
    };
  }, [isAdmin]);

  const backfillMissingCatalogDefaults = async () => {
    const [existingProductsSnap, existingLevelsSnap, existingCollectionsSnap] = await Promise.all([
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'inventory_levels')),
      getDocs(collection(db, 'collections')),
    ]);

    const existingProductIds = new Set<string>();
    existingProductsSnap.forEach((d) => existingProductIds.add(d.id));

    const existingLevelIds = new Set<string>();
    const existingLevelProductIds = new Set<string>();
    existingLevelsSnap.forEach((d) => {
      existingLevelIds.add(d.id);
      const data = d.data() as any;
      if (data?.productId) existingLevelProductIds.add(data.productId);
    });

    const existingCollectionIds = new Set<string>();
    existingCollectionsSnap.forEach((d) => existingCollectionIds.add(d.id));

    const seedBatch = writeBatch(db);
    const nowIso = new Date().toISOString();

    for (const prod of PRODUCTS) {
      if (!existingProductIds.has(prod.id)) {
        seedBatch.set(doc(db, 'products', prod.id), cleanUndefined({
          ...prod,
          updatedAt: nowIso
        }));
      }

      const lvlId = buildInventoryLevelId(prod.id);
      if (!existingLevelIds.has(lvlId) && !existingLevelProductIds.has(prod.id)) {
        const level = createDefaultInventoryLevel({
          productId: prod.id,
          quantityOnHand: prod.inventory ?? 25,
          sku: prod.sku,
        });
        seedBatch.set(doc(db, 'inventory_levels', level.id), cleanUndefined(level));
      }
    }

    for (const col of COLLECTIONS) {
      if (!existingCollectionIds.has(col.id)) {
        seedBatch.set(doc(db, 'collections', col.id), cleanUndefined(col));
      }
    }

    seedBatch.set(doc(db, 'settings', CATALOG_SEED_MARKER_ID), {
      syncedAt: nowIso,
      productCount: PRODUCTS.length,
      collectionCount: COLLECTIONS.length
    });

    await seedBatch.commit();
    setCatalogSeeded(true);
  };

  // Explicit destructive reset (only when resetCatalogToDefaults is explicitly invoked)
  const syncCatalogToDefaults = async () => {
    const targetCollections = ['products', 'collections', 'inventory_levels', 'collection_products'];
    const refsToDelete: ReturnType<typeof doc>[] = [];

    for (const collName of targetCollections) {
      const snap = await getDocs(collection(db, collName));
      snap.forEach((docSnap) => {
        refsToDelete.push(doc(db, collName, docSnap.id));
      });
    }

    for (let i = 0; i < refsToDelete.length; i += 400) {
      const delBatch = writeBatch(db);
      refsToDelete.slice(i, i + 400).forEach((ref) => delBatch.delete(ref));
      await delBatch.commit();
    }

    await backfillMissingCatalogDefaults();
  };

  useEffect(() => {
    if (authLoading || !isManager) return;

    let cancelled = false;
    const ensureCatalogSeeded = async () => {
      try {
        const markerSnap = await getDoc(doc(db, 'settings', CATALOG_SEED_MARKER_ID));
        if (!markerSnap.exists() && !cancelled) {
          await backfillMissingCatalogDefaults();
        }
      } catch (err) {
        console.warn('Catalog seed synchronization deferred:', err);
      }
    };

    ensureCatalogSeeded();
    return () => {
      cancelled = true;
    };
  }, [isManager, authLoading]);

  const addProduct = async (product: Product) => {
    const path = `products/${product.id}`;
    try {
      const userEmail = auth.currentUser?.email || 'admin@essentialsolar.jm';
      await ProductService.createProduct(product, userEmail);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, path);
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const path = `products/${id}`;
    try {
      const userEmail = auth.currentUser?.email || 'admin@essentialsolar.jm';
      await ProductService.updateProduct(id, updates, userEmail);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
    }
  };

  const removeProduct = async (id: string): Promise<any> => {
    const path = `products/${id}`;
    try {
      const userEmail = auth.currentUser?.email || 'admin@essentialsolar.jm';
      const report = await ProductService.deleteProduct(id, userEmail);
      if (report.blocked) {
        showToast(`🔴 BLOCKED - ${report.message}`, 'error');
        throw new Error(report.message);
      } else {
        showToast(`🟢 DELETED - ${report.message}`);
      }
      return report;
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  };

  const resetCatalogToDefaults = async () => {
    await syncCatalogToDefaults();
    showToast('Catalog reset to the 5 official Essential Solar products.');
  };

  const effectiveProducts = React.useMemo(() => {
    if (catalogSeeded) return products;
    if (products.length === 0) return PRODUCTS;
    const existingIds = new Set(products.map(p => p.id));
    return [...products, ...PRODUCTS.filter(p => !existingIds.has(p.id))];
  }, [products, catalogSeeded]);

  return (
    <ProductContext.Provider value={{ products: effectiveProducts, addProduct, updateProduct, removeProduct, resetCatalogToDefaults }}>
      {children}
    </ProductContext.Provider>
  );
}

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
