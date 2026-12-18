import { collection, doc, getDocs, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';
import { Collection, Product } from '../types';

export interface CollectionCondition {
  id?: string;
  field: string;
  operator: string;
  value: string | number;
}

export interface CollectionRuleSet {
  match?: 'all' | 'any';
  conditions?: CollectionCondition[];
}

export function matchProductToRules(product: Partial<Product> & Record<string, any>, ruleSet: CollectionRuleSet | null | undefined): boolean {
  if (!ruleSet || !ruleSet.conditions || ruleSet.conditions.length === 0) return false;

  const results = ruleSet.conditions.map((cond) => {
    let prodValue: string | number = '';

    if (cond.field === 'title') {
      prodValue = product.name || '';
    } else if (cond.field === 'tag') {
      const tags = product.tags || [];
      const val = String(cond.value ?? '').toLowerCase();
      if (cond.operator === 'equals') return tags.some((t: string) => t.toLowerCase() === val);
      if (cond.operator === 'not_equals') return !tags.some((t: string) => t.toLowerCase() === val);
      if (cond.operator === 'contains') return tags.some((t: string) => t.toLowerCase().includes(val));
      if (cond.operator === 'not_contains') return !tags.some((t: string) => t.toLowerCase().includes(val));
      return false;
    } else if (cond.field === 'type') {
      prodValue = product.category || (product.tags && product.tags[0]) || '';
    } else if (cond.field === 'vendor') {
      prodValue = product.brand || '';
    } else if (cond.field === 'price') {
      const pPrice = Number(product.price) || 0;
      const cValue = Number(cond.value) || 0;
      if (cond.operator === 'equals') return pPrice === cValue;
      if (cond.operator === 'not_equals') return pPrice !== cValue;
      if (cond.operator === 'greater_than') return pPrice > cValue;
      if (cond.operator === 'less_than') return pPrice < cValue;
      return false;
    }

    const testVal = String(prodValue).toLowerCase();
    const condVal = String(cond.value ?? '').toLowerCase();

    switch (cond.operator) {
      case 'equals':
        return testVal === condVal;
      case 'not_equals':
        return testVal !== condVal;
      case 'contains':
        return testVal.includes(condVal);
      case 'not_contains':
        return !testVal.includes(condVal);
      case 'starts_with':
        return testVal.startsWith(condVal);
      case 'ends_with':
        return testVal.endsWith(condVal);
      case 'greater_than':
        return Number(prodValue) > Number(cond.value);
      case 'less_than':
        return Number(prodValue) < Number(cond.value);
      default:
        return false;
    }
  });

  return ruleSet.match === 'any'
    ? results.some(Boolean)
    : results.every(Boolean);
}

export async function recountAllCollections(): Promise<void> {
  const [productsSnap, collectionsSnap, linksSnap] = await Promise.all([
    getDocs(collection(db, 'products')),
    getDocs(collection(db, 'collections')),
    getDocs(collection(db, 'collection_products')),
  ]);

  const activeProducts: Product[] = [];
  productsSnap.forEach((d) => {
    activeProducts.push({ id: d.id, ...d.data() } as Product);
  });

  const remainingLinks: Array<{ collection_id?: string }> = [];
  linksSnap.forEach((d) => {
    remainingLinks.push(d.data() as { collection_id?: string });
  });

  const recountBatch = writeBatch(db);
  collectionsSnap.forEach((docSnap) => {
    const col = docSnap.data() as Collection;
    const isAutomated = col.type === 'automated' || col.collection_type === 'automated';
    let matchedCount = 0;

    if (isAutomated) {
      const ruleSet = col.rule_set || (col.conditions ? { conditions: col.conditions, match: col.conditionOperator || 'all' } : null);
      matchedCount = activeProducts.filter((p) => matchProductToRules(p, ruleSet)).length;
    } else {
      matchedCount = remainingLinks.filter((link) => link.collection_id === docSnap.id).length;
    }

    recountBatch.update(doc(db, 'collections', docSnap.id), { productCount: matchedCount });
  });

  await recountBatch.commit();
}
