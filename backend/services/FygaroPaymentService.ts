import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  setDoc,
  collection,
  writeBatch,
  Timestamp,
  arrayUnion,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { DiscountCoupon, Order, Product, ShippingRate } from '../../src/types';
import {
  buildCustomerId,
  DEFAULT_FALLBACK_SHIPPING_FEE,
  DEFAULT_GCT_RATE,
} from '../../src/lib/storeConstants';
import { resolveShippingRate } from '../../src/lib/shippingZones';
import { buildInventoryTransaction, resolveLineItemLevelId } from '../../src/lib/inventory';
import { NotificationService } from './NotificationService';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export interface FygaroCheckoutPayload {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress: string;
  city?: string;
  parish: string;
  fulfillment_type?: 'shipping' | 'pickup';
  shipping_parish?: string | null;
  pickup_location_id?: string | null;
  cartItems: Array<{
    id: string;
    originalProductId: string;
    variantId?: string;
    name: string;
    price: number;
    quantity: number;
    imageUrl: string;
  }>;
  discountCode?: string;
  discountAmount?: number;
  subtotal: number;
  taxes: number;
  total: number;
}

export class FygaroPaymentService {
  static async initializeCheckout(payload: FygaroCheckoutPayload): Promise<{
    orderId: string;
    checkoutUrl: string;
    paymentReference: string;
  }> {
    const orderNum = Math.floor(10000 + Math.random() * 90000);
    const orderId = `#${orderNum}F`;
    const paymentReference = `FYG-TX-${Date.now()}-${orderNum}`;

    // Re-read authoritative catalog prices from Firestore rather than trusting client prices.
    const resolvedItems = await Promise.all(
      payload.cartItems.map(async (item) => {
        const prodId = item.originalProductId || item.id;
        let unitPrice = Number(item.price) || 0;
        let category: string | undefined;
        try {
          const prodSnap = await getDoc(doc(db, 'products', prodId));
          if (prodSnap.exists()) {
            const prod = prodSnap.data() as Product;
            category = prod.category;
            if (item.variantId && Array.isArray(prod.variants)) {
              const matchedVariant = prod.variants.find((v) => v.id === item.variantId);
              if (matchedVariant && typeof matchedVariant.price === 'number') {
                unitPrice = matchedVariant.price;
              }
            } else if (typeof prod.price === 'number') {
              unitPrice = prod.price;
            }
          }
        } catch {
          // Fall back to submitted item price if Firestore catalog lookup is unavailable.
        }
        return {
          ...item,
          originalProductId: prodId,
          price: Math.max(0, unitPrice),
          quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
          category,
        };
      })
    );

    const rawSubtotal = resolvedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let discountAmt = 0;
    let isFreeShippingCoupon = false;
    const normalizedCode = (payload.discountCode || '').trim().toUpperCase();
    if (normalizedCode) {
      const discSnap = await getDoc(doc(db, 'discounts', normalizedCode));
      if (discSnap.exists()) {
        const coupon = discSnap.data() as DiscountCoupon;
        if (coupon.status === 'Active' && (!coupon.minPurchase || rawSubtotal >= coupon.minPurchase)) {
          let eligibleSubtotal = rawSubtotal;
          if (coupon.appliesTo === 'category' && coupon.targetCategory) {
            const targetCat = coupon.targetCategory.toLowerCase().trim();
            eligibleSubtotal = resolvedItems
              .filter((i) => (i.category || '').toLowerCase().trim() === targetCat)
              .reduce((sum, i) => sum + i.price * i.quantity, 0);
          } else if (coupon.appliesTo === 'specific_products' && coupon.targetProductIds?.length) {
            eligibleSubtotal = resolvedItems
              .filter(
                (i) =>
                  coupon.targetProductIds!.includes(i.id) ||
                  coupon.targetProductIds!.includes(i.originalProductId)
              )
              .reduce((sum, i) => sum + i.price * i.quantity, 0);
          }

          if (coupon.type === 'Percentage') {
            discountAmt = eligibleSubtotal * ((parseFloat(coupon.value) || 0) / 100);
          } else if (coupon.type === 'Fixed Amount') {
            discountAmt = Math.min(eligibleSubtotal, parseFloat(coupon.value) || 0);
          } else if (coupon.type === 'Free Shipping') {
            isFreeShippingCoupon = true;
          }
        }
      }
    }

    let gctRate = DEFAULT_GCT_RATE;
    try {
      const storeConfigSnap = await getDoc(doc(db, 'settings', 'store_config'));
      const cfgTax = storeConfigSnap.exists() ? storeConfigSnap.data()?.markets?.taxPercentage : undefined;
      if (typeof cfgTax === 'number' && cfgTax >= 0 && cfgTax <= 100) {
        gctRate = cfgTax / 100;
      }
    } catch {
      // Keep default GCT rate when store_config is absent.
    }

    const secureSubtotal = Math.max(0, rawSubtotal - discountAmt);
    const secureTaxes = secureSubtotal * gctRate;

    const isPickup = payload.fulfillment_type === 'pickup';
    let deliveryFee = 0;
    let shipping_rate_id: string | null = null;
    let shipping_parish: string | null = null;
    let fulfillmentLocation = payload.shippingAddress || 'Jamaica';

    if (isPickup) {
      if (payload.pickup_location_id) {
        const locSnap = await getDoc(doc(db, 'pickup_locations', payload.pickup_location_id));
        if (locSnap.exists()) {
          const loc = locSnap.data();
          fulfillmentLocation = loc.name || fulfillmentLocation;
        }
      }
    } else {
      const targetParish = (payload.shipping_parish || payload.parish || '').trim();
      const ratesSnap = await getDocs(collection(db, 'shipping_rates'));
      const rates = ratesSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as ShippingRate[];
      const matched = resolveShippingRate(rates, {
        parish: targetParish,
        city: payload.city,
        address: payload.shippingAddress,
      });

      deliveryFee = isFreeShippingCoupon ? 0 : DEFAULT_FALLBACK_SHIPPING_FEE;
      if (matched) {
        shipping_rate_id = matched.id;
        shipping_parish = matched.name;
        if (!isFreeShippingCoupon) {
          deliveryFee = matched.rate || 0;
          if (
            matched.free_shipping_threshold !== undefined &&
            matched.free_shipping_threshold !== null &&
            secureSubtotal >= matched.free_shipping_threshold
          ) {
            deliveryFee = 0;
          }
        }
      }
      fulfillmentLocation = `${payload.shippingAddress || ''}, ${shipping_parish || targetParish || ''}`
        .trim()
        .replace(/^, |,$/g, '') || 'Jamaica';
    }

    const secureGrandTotal = secureSubtotal + secureTaxes + deliveryFee;

    const nowIso = new Date().toISOString();
    const dateStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    const newOrder = {
      id: orderId,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail.toLowerCase().trim(),
      customerPhone: payload.customerPhone || '',
      date: dateStr,
      subtotal: secureSubtotal,
      taxes: secureTaxes,
      total: secureGrandTotal,
      discountCode: normalizedCode,
      discountAmount: discountAmt,
      status: 'pending',
      paymentStatus: 'pending',
      fulfillmentStatus: 'unfulfilled',
      fulfillment_method: isPickup ? 'pickup' : 'delivery',
      fulfillment_type: isPickup ? 'pickup' : 'shipping',
      shipping_rate_id,
      shipping_parish: isPickup ? null : shipping_parish || payload.parish,
      pickup_location_id: isPickup ? payload.pickup_location_id || null : null,
      shipping_cost: deliveryFee,
      shipping_total: deliveryFee,
      grand_total: secureGrandTotal,
      shipping_address: isPickup
        ? null
        : {
            line1: payload.shippingAddress,
            parish: shipping_parish || payload.parish,
            phone: payload.customerPhone || '',
          },
      fulfillmentLocation,
      items: resolvedItems.reduce((sum, item) => sum + item.quantity, 0),
      lineItems: resolvedItems.map((item) => ({
        id: item.id,
        productId: item.originalProductId,
        ...(item.variantId ? { variantId: item.variantId } : {}),
        productName: item.name,
        price: item.price,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
        sku: item.variantId
          ? `${item.originalProductId.toUpperCase()}-${item.variantId.toUpperCase()}`
          : item.id.toUpperCase(),
      })),
      paymentReference,
      createdAt: nowIso,
      timeline: [
        {
          id: `tl_init_${Date.now()}`,
          type: 'system',
          content: `🛒 Checkout initiated with Fygaro Payment Link. Payment Reference: ${paymentReference}`,
          timestamp: new Date().toLocaleTimeString('en-US') + ' ' + dateStr,
        },
      ],
    };

    await setDoc(doc(db, 'orders', orderId), newOrder);

    const baseAppUrl = process.env.DEV_APP_URL || process.env.APP_URL || '';
    const callbackUrl = `${baseAppUrl}/api/payments/fygaro/callback`;
    const checkoutUrl = `https://checkout.fygaro.com/p/essential-solar-jm?orderId=${encodeURIComponent(orderId)}&ref=${encodeURIComponent(paymentReference)}&amount=${secureGrandTotal}&currency=JMD&email=${encodeURIComponent(payload.customerEmail)}&callback=${encodeURIComponent(callbackUrl)}`;

    return {
      orderId,
      checkoutUrl,
      paymentReference,
    };
  }

  static async verifyWebhook(payload: {
    orderId: string;
    reference: string;
    amount: number;
    status: 'success' | 'failed';
    signature?: string;
  }): Promise<{ success: boolean; orderId: string; status: string; error?: string }> {
    const { orderId, reference, amount, status } = payload;

    const orderDocRef = doc(db, 'orders', orderId);
    const orderSnap = await getDoc(orderDocRef);

    if (!orderSnap.exists()) {
      return {
        success: false,
        orderId,
        status: 'not_found',
        error: 'Order not found matching webhook request ID',
      };
    }

    const orderData = orderSnap.data() as Order & { paymentReference?: string };

    if (orderData.paymentReference && orderData.paymentReference !== reference) {
      return { success: false, orderId, status: 'invalid_ref', error: 'Transactional token mismatch' };
    }

    if (Math.abs(orderData.total - amount) > 0.01) {
      return {
        success: false,
        orderId,
        status: 'amount_mismatch',
        error: `Charged amount (${amount}) does not match order grand total (${orderData.total})`,
      };
    }

    const nowIso = new Date().toISOString();
    const dateStr = new Date().toLocaleDateString('en-US');
    const updateTimeStr = new Date().toLocaleTimeString('en-US') + ' ' + dateStr;

    if (status !== 'success') {
      await updateDoc(orderDocRef, {
        paymentStatus: 'pending',
        status: 'pending',
        timeline: arrayUnion({
          id: `tl_webhook_fail_${Date.now()}`,
          type: 'system',
          content: `⚠️ Hook reported payment attempt failed or was cancelled. Reference: ${reference}`,
          timestamp: updateTimeStr,
        }),
      });

      return { success: false, orderId, status: 'failed', error: 'Fygaro reported a declined payment state' };
    }

    if (orderData.paymentStatus === 'paid') {
      return { success: true, orderId, status: 'already_processed' };
    }

    await updateDoc(orderDocRef, {
      paymentStatus: 'paid',
      payment_method: 'online',
      status: 'payment_confirmed',
      status_history: arrayUnion({
        status: 'payment_confirmed',
        timestamp: nowIso,
        changed_by: 'Fygaro Webhook',
        note: `Payment verified via Fygaro reference ${reference}`,
      }),
      timeline: arrayUnion({
        id: `tl_webhook_success_${Date.now()}`,
        type: 'system',
        content: `💳 Payment verified via Fygaro Webhook. Amount: $${amount} JMD. Reference: ${reference}`,
        timestamp: updateTimeStr,
      }),
    });

    NotificationService.sendNotification('payment_confirmed', orderData.customerEmail, {
      ...orderData,
      paymentStatus: 'paid',
      status: 'payment_confirmed',
    }).catch((err) => {
      console.error('Async payment_confirmed notification dispatch failed:', err);
    });

    try {
      if (orderData.lineItems?.length) {
        const batchList = writeBatch(db);
        for (const item of orderData.lineItems) {
          const { levelId, variantId } = resolveLineItemLevelId(item as any);
          const lvlRef = doc(db, 'inventory_levels', levelId);
          const lvlSnap = await getDoc(lvlRef);

          if (lvlSnap.exists()) {
            const onHand = lvlSnap.data().quantityOnHand || 0;
            const prevReserved = lvlSnap.data().quantityReserved || 0;
            const newReserved = prevReserved + item.quantity;
            const newAvailable = Math.max(0, onHand - newReserved);

            batchList.update(lvlRef, {
              quantityReserved: newReserved,
              quantityAvailable: newAvailable,
              updatedAt: nowIso,
            });

            const tx = buildInventoryTransaction({
              prefix: 'fyg',
              productId: item.productId,
              variantId: variantId || null,
              transactionType: 'reserved',
              quantityChange: item.quantity,
              quantityBefore: onHand,
              quantityAfter: onHand,
              referenceType: 'order',
              referenceId: orderId,
              notes: `Reserved stock on verified Fygaro payment for Order ${orderId}`,
              performedBy: 'Fygaro Webhook',
            });
            batchList.set(doc(db, 'inventory_transactions', tx.id), tx);
          }
        }
        await batchList.commit();
      }
    } catch (stockErr) {
      console.error('Backend warning inside FygaroPaymentService stock sync:', stockErr);
    }

    try {
      if (orderData.customerEmail) {
        const custId = buildCustomerId(orderData.customerEmail);
        const custRef = doc(db, 'customers', custId);
        const custSnap = await getDoc(custRef);

        if (custSnap.exists()) {
          const oldPoints = custSnap.data().loyaltyPoints || 0;
          const oldSpent = custSnap.data().spent || 0;
          const oldOrders = custSnap.data().orders || 0;

          const pointsEarned = Math.ceil(amount / 1000);
          const record = {
            id: `ly_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
            points: pointsEarned,
            description: `Payment reward: Order ${orderId}`,
            date: dateStr,
          };

          await updateDoc(custRef, {
            loyaltyPoints: oldPoints + pointsEarned,
            loyaltyHistory: arrayUnion(record),
            spent: oldSpent + amount,
            orders: oldOrders + 1,
            lastOrder: dateStr,
          });
        }
      }
    } catch (custErr) {
      console.error('Backend warning inside FygaroPaymentService loyalty points sync:', custErr);
    }

    try {
      if (orderData.discountCode) {
        const cleanCode = orderData.discountCode.trim().toUpperCase();
        const discountRef = doc(db, 'discounts', cleanCode);
        const discountSnap = await getDoc(discountRef);
        if (discountSnap.exists()) {
          await updateDoc(discountRef, {
            used: (discountSnap.data().used || 0) + 1,
          });
        }
      }
    } catch (discErr) {
      console.error('Backend warning updating discount usage count:', discErr);
    }

    try {
      const auditId = `audit_pay_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      await setDoc(doc(db, 'activityLogs', auditId), {
        id: auditId,
        action: 'order_payment_verified',
        actor: 'Fygaro Webhook',
        entityId: orderId,
        entityType: 'order',
        details: `Order total $${amount} JMD successfully paid and matched with reference token ${reference}.`,
        timestamp: Timestamp.now(),
      });
    } catch (auditErr) {
      console.error('Failed writing audit activity logs:', auditErr);
    }

    return { success: true, orderId, status: 'processed_successfully' };
  }

  static async reconcileManual(
    orderId: string,
    financeUser: string,
    reason: string
  ): Promise<{ success: boolean }> {
    const orderDocRef = doc(db, 'orders', orderId);
    const orderSnap = await getDoc(orderDocRef);

    if (!orderSnap.exists()) {
      throw new Error('Unable to locate order in Firestore');
    }

    const orderData = orderSnap.data();
    if (orderData.paymentStatus === 'paid') {
      return { success: true };
    }

    const nowIso = new Date().toISOString();
    const dateStr = new Date().toLocaleDateString('en-US');
    const updateTimeStr = new Date().toLocaleTimeString('en-US') + ' ' + dateStr;

    await updateDoc(orderDocRef, {
      paymentStatus: 'paid',
      payment_method: 'manual_override',
      status: 'payment_confirmed',
      status_history: arrayUnion({
        status: 'payment_confirmed',
        timestamp: nowIso,
        changed_by: financeUser,
        note: `Manual reconciliation: ${reason}`,
      }),
      timeline: arrayUnion({
        id: `tl_reconcile_manual_${Date.now()}`,
        type: 'system',
        content: `✅ Paid status overridden via Finance Manual Reconciliation. Officer: ${financeUser}. Justification: ${reason}`,
        timestamp: updateTimeStr,
      }),
    });

    NotificationService.sendNotification('payment_confirmed', orderData.customerEmail, {
      ...orderData,
      paymentStatus: 'paid',
      status: 'payment_confirmed',
    }).catch((err) => {
      console.error('Async payment_confirmed manual override notification dispatch failed:', err);
    });

    const auditId = `audit_reconcile_${Date.now()}`;
    await setDoc(doc(db, 'activityLogs', auditId), {
      id: auditId,
      action: 'manual_charge_reconciled',
      actor: financeUser,
      entityId: orderId,
      entityType: 'order',
      details: `Manual bypass reconciliation completed for Order ${orderId}. Officer: ${financeUser}. Justification: ${reason}`,
      timestamp: Timestamp.now(),
    });

    return { success: true };
  }
}
