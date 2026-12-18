import {
  InventoryLevel,
  InventoryReferenceType,
  InventoryTransaction,
  InventoryTransactionType,
} from '../types';

export const DEFAULT_INVENTORY_CONFIG = {
  reorderPoint: 10,
  reorderQuantity: 50,
  variantReorderQuantity: 30,
  lowStockThreshold: 5,
} as const;

export function buildInventoryLevelId(productId: string, variantId?: string | null): string {
  const raw = variantId ? `lvl_${productId}_${variantId}` : `lvl_${productId}`;
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

export function extractLineItemVariantId(item: {
  variantId?: string | null;
  sku?: string;
  productId?: string;
}): string {
  if (item.variantId && item.variantId.trim()) {
    return item.variantId.trim();
  }
  if (item.sku && item.productId) {
    const prefix = `${item.productId.toUpperCase()}-`;
    if (item.sku.toUpperCase().startsWith(prefix)) {
      return item.sku.slice(prefix.length).toLowerCase();
    }
  }
  return '';
}

export function resolveLineItemLevelId(item: {
  productId: string;
  variantId?: string | null;
  sku?: string;
}): { levelId: string; variantId: string } {
  const variantId = extractLineItemVariantId(item);
  return {
    levelId: buildInventoryLevelId(item.productId, variantId || undefined),
    variantId,
  };
}

export function createDefaultInventoryLevel(params: {
  productId: string;
  variantId?: string;
  quantityOnHand: number;
  sku?: string;
  barcode?: string;
  isTracked?: boolean;
  lowStockThreshold?: number;
  reorderPoint?: number;
  reorderQuantity?: number;
}): InventoryLevel {
  const nowIso = new Date().toISOString();
  const countedStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const onHand = Math.max(0, Number(params.quantityOnHand) || 0);
  const isVariant = Boolean(params.variantId);

  return {
    id: buildInventoryLevelId(params.productId, params.variantId),
    productId: params.productId,
    ...(params.variantId ? { variantId: params.variantId } : {}),
    quantityOnHand: onHand,
    quantityReserved: 0,
    quantityAvailable: onHand,
    quantityIncoming: 0,
    reorderPoint: params.reorderPoint ?? DEFAULT_INVENTORY_CONFIG.reorderPoint,
    reorderQuantity:
      params.reorderQuantity ??
      (isVariant
        ? DEFAULT_INVENTORY_CONFIG.variantReorderQuantity
        : DEFAULT_INVENTORY_CONFIG.reorderQuantity),
    lowStockThreshold: params.lowStockThreshold ?? DEFAULT_INVENTORY_CONFIG.lowStockThreshold,
    isTracked: params.isTracked ?? true,
    ...(params.sku ? { sku: params.sku } : {}),
    ...(params.barcode ? { barcode: params.barcode } : {}),
    lastCountedAt: countedStr,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function buildInventoryTransaction(params: {
  prefix: string;
  productId: string;
  variantId?: string | null;
  transactionType: InventoryTransactionType;
  quantityChange: number;
  quantityBefore: number;
  quantityAfter: number;
  referenceType: InventoryReferenceType;
  referenceId?: string;
  notes?: string;
  performedBy: string;
}): InventoryTransaction {
  const id = `tx_${params.prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    productId: params.productId,
    ...(params.variantId ? { variantId: params.variantId } : {}),
    transactionType: params.transactionType,
    quantityChange: params.quantityChange,
    quantityBefore: params.quantityBefore,
    quantityAfter: params.quantityAfter,
    referenceType: params.referenceType,
    ...(params.referenceId ? { referenceId: params.referenceId } : {}),
    ...(params.notes ? { notes: params.notes } : {}),
    performedBy: params.performedBy,
    performedAt: new Date().toISOString(),
  };
}
