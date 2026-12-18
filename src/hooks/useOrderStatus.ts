import { useState, useEffect } from 'react';
import { doc, onSnapshot, runTransaction, Timestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, cleanUndefined } from '../firebase';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Order, OrderStatus, StatusHistoryEntry, TimelineEntry } from '../types';
import { canTransition, getStatusConfig } from '../lib/orderStatus';
import { resolveLineItemLevelId, buildInventoryTransaction } from '../lib/inventory';
import { showToast } from '../lib/toast';

export function useOrderStatus(orderId?: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAdminAuth();

  const changedByEmail = user?.email || 'admin@essentialsolar.jm';

  useEffect(() => {
    if (!orderId) {
      setOrder(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const docRef = doc(db, 'orders', orderId);
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setOrder({ ...docSnap.data(), id: docSnap.id } as Order);
        } else {
          setOrder(null);
          setError(`Order ${orderId} not found`);
        }
        setLoading(false);
      },
      (err) => {
        console.error(`Error loading order ${orderId}:`, err);
        setError(err.message);
        setLoading(false);
        handleFirestoreError(err, OperationType.GET, `orders/${orderId}`);
      }
    );

    return () => unsubscribe();
  }, [orderId]);

  const updateOrderStatus = async (
    targetStatus: OrderStatus,
    note?: string,
    paymentMethodOverride?: 'online' | 'bank_transfer' | 'manual_override' | 'cod',
    isManualJump: boolean = false
  ) => {
    if (!orderId) throw new Error('No active order ID');

    const orderDocRef = doc(db, 'orders', orderId);
    let updatedOrderSnapshot: Order | null = null;

    try {
      await runTransaction(db, async (transaction) => {
        const orderSnap = await transaction.get(orderDocRef);
        if (!orderSnap.exists()) {
          throw new Error(`Order ${orderId} not found in Firestore`);
        }

        const currentOrder = { ...orderSnap.data(), id: orderSnap.id } as Order;
        updatedOrderSnapshot = currentOrder;
        const currentStatus = currentOrder.status || 'pending';
        const fulfillmentMethod = currentOrder.fulfillment_method || 'pickup';

        if (!canTransition(currentStatus, targetStatus, fulfillmentMethod, isManualJump)) {
          throw new Error(`Transition from ${currentStatus} to ${targetStatus} is disallowed.`);
        }

        const currentHistory = currentOrder.status_history || [];
        const wasReserved =
          currentHistory.some((h) => h.status === 'payment_confirmed') && currentStatus !== 'completed';
        const lineItems = currentOrder.lineItems || [];
        const needsLevelReads =
          lineItems.length > 0 &&
          (targetStatus === 'payment_confirmed' ||
            targetStatus === 'completed' ||
            (targetStatus === 'cancelled' && wasReserved));

        // Firestore transactions require all reads before any writes.
        const resolvedItems = needsLevelReads
          ? lineItems.map((item) => {
              const { levelId, variantId } = resolveLineItemLevelId(item as any);
              return {
                item,
                variantId,
                lvlRef: doc(db, 'inventory_levels', levelId),
                prodRef: doc(db, 'products', item.productId),
              };
            })
          : [];

        const levelSnaps = needsLevelReads
          ? await Promise.all(resolvedItems.map((entry) => transaction.get(entry.lvlRef)))
          : [];

        const uniqueProductIds = targetStatus === 'completed'
          ? Array.from(new Set(resolvedItems.map((entry) => entry.item.productId)))
          : [];
        const productSnapsMap = new Map<string, { ref: ReturnType<typeof doc>; data: any }>();
        if (uniqueProductIds.length > 0) {
          const prodRefs = uniqueProductIds.map((pid) => doc(db, 'products', pid));
          const prodSnaps = await Promise.all(prodRefs.map((ref) => transaction.get(ref)));
          prodSnaps.forEach((snap, idx) => {
            if (snap.exists()) {
              productSnapsMap.set(uniqueProductIds[idx], { ref: prodRefs[idx], data: snap.data() });
            }
          });
        }

        const nowIso = new Date().toISOString();
        const dateStr = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        });
        const timestampStr = `${new Date().toLocaleTimeString('en-US')} ${dateStr}`;

        const newHistoryEntry: StatusHistoryEntry = {
          status: targetStatus,
          timestamp: nowIso,
          changed_by: changedByEmail,
          note: note || `Order advanced to ${getStatusConfig(targetStatus).label}`,
        };

        const newTimelineEntries: TimelineEntry[] = [
          {
            id: `tl_sc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            type: 'system',
            content: `🔄 Status changed: **${getStatusConfig(currentStatus).label}** ➔ **${getStatusConfig(targetStatus).label}** by _${changedByEmail}_.${note ? ` Note: "${note}"` : ''}`,
            timestamp: timestampStr,
          },
        ];

        const orderUpdates: Partial<Order> = {
          status: targetStatus,
          status_history: [...currentHistory, newHistoryEntry],
        };

        if (targetStatus === 'payment_confirmed') {
          orderUpdates.paymentStatus = 'paid';
          if (paymentMethodOverride) {
            orderUpdates.payment_method = paymentMethodOverride;
          }

          newTimelineEntries.push({
            id: `tl_pc_${Date.now()}`,
            type: 'system',
            content: `💳 Payment confirmed via ${paymentMethodOverride || 'Manual Override'}. Reserved stock and queued for picking.`,
            timestamp: timestampStr,
          });

          resolvedItems.forEach((entry, idx) => {
            const lvlSnap = levelSnaps[idx];
            if (!lvlSnap?.exists()) return;

            const onHand = lvlSnap.data().quantityOnHand || 0;
            const prevReserved = lvlSnap.data().quantityReserved || 0;
            const newReserved = prevReserved + entry.item.quantity;
            const newAvailable = Math.max(0, onHand - newReserved);

            transaction.update(entry.lvlRef, {
              quantityReserved: newReserved,
              quantityAvailable: newAvailable,
              updatedAt: nowIso,
            });

            const tx = buildInventoryTransaction({
              prefix: 'res',
              productId: entry.item.productId,
              variantId: entry.variantId || null,
              transactionType: 'reserved',
              quantityChange: entry.item.quantity,
              quantityBefore: onHand,
              quantityAfter: onHand,
              referenceType: 'order',
              referenceId: orderId,
              notes: `Reserved for order ${orderId}`,
              performedBy: changedByEmail,
            });
            transaction.set(doc(db, 'inventory_transactions', tx.id), cleanUndefined(tx));
          });
        }

        if (targetStatus === 'picked') {
          newTimelineEntries.push({
            id: `tl_picked_${Date.now()}`,
            type: 'system',
            content: `📋 Pick list compiled and items retrieved from physical shelves. Ready to package.`,
            timestamp: timestampStr,
          });
        }

        if (targetStatus === 'packed') {
          newTimelineEntries.push({
            id: `tl_packed_${Date.now()}`,
            type: 'system',
            content: `📦 Order packaged securely. Packing slip printed.`,
            timestamp: timestampStr,
          });
        }

        if (targetStatus === 'ready_for_pickup') {
          newTimelineEntries.push({
            id: `tl_rfp_${Date.now()}`,
            type: 'system',
            content: `🔔 SMS & Email notification dispatched to customer: "Your order is ready for pickup! Awaiting customer arrival."`,
            timestamp: timestampStr,
          });
        }

        if (targetStatus === 'ready_for_delivery') {
          newTimelineEntries.push({
            id: `tl_rfd_${Date.now()}`,
            type: 'system',
            content: `🚚 SMS & Email notification dispatched to customer: "Your order is ready for delivery! Assigned to courier backlog."`,
            timestamp: timestampStr,
          });
        }

        if (targetStatus === 'completed') {
          orderUpdates.fulfillmentStatus = 'fulfilled';
          newTimelineEntries.push({
            id: `tl_comp_${Date.now()}`,
            type: 'system',
            content: `🟢 Order fulfilled successfully. ${fulfillmentMethod === 'pickup' ? 'Picked up by client.' : 'Courier confirmed safe dropoff.'} Thank you.`,
            timestamp: timestampStr,
          });

          const productPatches = new Map<string, { ref: ReturnType<typeof doc>; data: any }>();
          resolvedItems.forEach((entry, idx) => {
            const lvlSnap = levelSnaps[idx];
            if (!lvlSnap?.exists()) return;

            const prevOnHand = lvlSnap.data().quantityOnHand || 0;
            const prevReserved = lvlSnap.data().quantityReserved || 0;
            const newOnHand = Math.max(0, prevOnHand - entry.item.quantity);
            const newReserved = Math.max(0, prevReserved - entry.item.quantity);
            const newAvailable = Math.max(0, newOnHand - newReserved);

            transaction.update(entry.lvlRef, {
              quantityOnHand: newOnHand,
              quantityReserved: newReserved,
              quantityAvailable: newAvailable,
              updatedAt: nowIso,
            });

            const tx = buildInventoryTransaction({
              prefix: 'complete',
              productId: entry.item.productId,
              variantId: entry.variantId || null,
              transactionType: 'sold',
              quantityChange: -entry.item.quantity,
              quantityBefore: prevOnHand,
              quantityAfter: newOnHand,
              referenceType: 'order',
              referenceId: orderId,
              notes: `Stock deducted on order ${orderId} completion`,
              performedBy: changedByEmail,
            });
            transaction.set(doc(db, 'inventory_transactions', tx.id), cleanUndefined(tx));

            const prodEntry = productPatches.get(entry.item.productId) || productSnapsMap.get(entry.item.productId);
            if (prodEntry) {
              const prodData = { ...prodEntry.data };
              if (entry.variantId && Array.isArray(prodData.variants)) {
                prodData.variants = prodData.variants.map((v: any) =>
                  v.id === entry.variantId ? { ...v, inventory: newOnHand } : v
                );
                const totalStock = prodData.variants.reduce((sum: number, v: any) => sum + (v.inventory || 0), 0);
                prodData.inStock = totalStock > 0;
              } else {
                prodData.inventory = newOnHand;
                prodData.inStock = newOnHand > 0;
              }
              productPatches.set(entry.item.productId, { ref: prodEntry.ref, data: prodData });
            }
          });

          productPatches.forEach(({ ref, data }) => {
            if (Array.isArray(data.variants)) {
              transaction.update(ref, { variants: data.variants, inStock: data.inStock });
            } else {
              transaction.update(ref, { inventory: data.inventory, inStock: data.inStock });
            }
          });

          const auditId = `audit_order_completed_${Date.now()}`;
          transaction.set(doc(db, 'activityLogs', auditId), {
            id: auditId,
            action: 'order_completed',
            actor: changedByEmail,
            entityId: orderId,
            entityType: 'order',
            details: `Order ${orderId} grand total $${currentOrder.total} JMD marked Completed and fulfilled successfully.`,
            timestamp: Timestamp.now(),
          });
        }

        if (targetStatus === 'cancelled') {
          newTimelineEntries.push({
            id: `tl_cancel_${Date.now()}`,
            type: 'system',
            content: `❌ Order Cancelled. Reason: "${note || 'Not specified'}". SMS/Email cancellation dispatch triggered.`,
            timestamp: timestampStr,
          });

          if (wasReserved) {
            resolvedItems.forEach((entry, idx) => {
              const lvlSnap = levelSnaps[idx];
              if (!lvlSnap?.exists()) return;

              const onHand = lvlSnap.data().quantityOnHand || 0;
              const prevReserved = lvlSnap.data().quantityReserved || 0;
              const newReserved = Math.max(0, prevReserved - entry.item.quantity);
              const newAvailable = Math.max(0, onHand - newReserved);

              transaction.update(entry.lvlRef, {
                quantityReserved: newReserved,
                quantityAvailable: newAvailable,
                updatedAt: nowIso,
              });

              const tx = buildInventoryTransaction({
                prefix: 'unres',
                productId: entry.item.productId,
                variantId: entry.variantId || null,
                transactionType: 'unreserved',
                quantityChange: -entry.item.quantity,
                quantityBefore: onHand,
                quantityAfter: onHand,
                referenceType: 'order',
                referenceId: orderId,
                notes: 'Released reserved stock on order cancellation',
                performedBy: changedByEmail,
              });
              transaction.set(doc(db, 'inventory_transactions', tx.id), cleanUndefined(tx));
            });
          }

          const wasPaid = currentOrder.paymentStatus === 'paid' || currentStatus === 'payment_confirmed';
          if (wasPaid) {
            newTimelineEntries.push({
              id: `tl_refund_flag_${Date.now()}`,
              type: 'system',
              content: `💰 [Refund Flagged] Order # ${orderId} cancelled after payment verification. Queued in finance refund backlog.`,
              timestamp: timestampStr,
            });
          }

          const auditId = `audit_order_cancelled_${Date.now()}`;
          transaction.set(doc(db, 'activityLogs', auditId), {
            id: auditId,
            action: 'order_cancelled',
            actor: changedByEmail,
            entityId: orderId,
            entityType: 'order',
            details: `Order ${orderId} cancelled by ${changedByEmail}. Reason: ${note || 'None given'}.`,
            timestamp: Timestamp.now(),
          });
        }

        orderUpdates.timeline = [...(currentOrder.timeline || []), ...newTimelineEntries];
        transaction.update(orderDocRef, cleanUndefined(orderUpdates));
      });

      showToast(`Order ${orderId} successfully advanced to ${getStatusConfig(targetStatus).label}`, 'success');

      const notifyOrder = updatedOrderSnapshot || order;
      if (notifyOrder?.customerEmail) {
        const triggerMap: Partial<Record<OrderStatus, string>> = {
          payment_confirmed: 'payment_confirmed',
          picked: 'order_picked',
          packed: 'order_packed',
          ready_for_pickup: 'ready_for_pickup',
          ready_for_delivery: 'ready_for_delivery',
          completed: 'order_completed',
          cancelled: 'order_cancelled',
        };
        const triggerName = triggerMap[targetStatus];
        if (triggerName) {
          fetch('/api/notifications/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              event_trigger: triggerName,
              to: notifyOrder.customerEmail,
              data: {
                ...notifyOrder,
                status: targetStatus,
                cancellation_reason: note || '',
              },
            }),
          }).catch((err) => {
            console.error('Failed dispatching status email notification:', err);
          });
        }
      }
    } catch (err: any) {
      console.error('Failed to change order status in transaction:', err);
      showToast(err.message || 'Error updating order status', 'error');
      throw err;
    }
  };

  return {
    order,
    loading,
    error,
    updateOrderStatus,
  };
}
