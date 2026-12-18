import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { OFFICIAL_SHIPPING_RATES, buildOfficialShippingRatePayload } from '../src/lib/shippingZones';

async function run() {
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

  const isRollback = process.argv.includes('--rollback');

  if (isRollback) {
    console.log('🔄 Rolling back shipping rates and pickup locations migration...');
    for (const zone of OFFICIAL_SHIPPING_RATES) {
      await deleteDoc(doc(db, 'shipping_rates', zone.id));
      console.log(`Deleted rate: ${zone.id}`);
    }

    await deleteDoc(doc(db, 'pickup_locations', 'pickup_kgn_main'));
    console.log(`Deleted pickup location: pickup_kgn_main`);

    console.log('Rollback completed.');
  } else {
    console.log('🚀 Starting shipping rates database migration...');

    const nowIso = new Date().toISOString();
    for (const zone of OFFICIAL_SHIPPING_RATES) {
      await setDoc(
        doc(db, 'shipping_rates', zone.id),
        {
          ...buildOfficialShippingRatePayload(zone, nowIso),
          created_at: nowIso,
        },
        { merge: true }
      );
    }
    console.log(`✅ ${OFFICIAL_SHIPPING_RATES.length} Jamaica delivery zones initialized in shipping_rates collection.`);

    // 2. Create default pickup_location
    await setDoc(doc(db, 'pickup_locations', 'pickup_kgn_main'), {
      id: 'pickup_kgn_main',
      name: 'Kingston Main Store',
      address: '123 Ocean Blvd, Kingston',
      parish: 'Kingston',
      phone: '876-555-0100',
      hours: 'Mon-Fri 9am-5pm',
      is_active: true,
      is_default: true
    }, { merge: true });
    console.log('✅ Default pickup location initialized.');

    // 3. Migrate existing orders
    const ordersSnap = await getDocs(collection(db, 'orders'));
    let count = 0;
    for (const orderDoc of ordersSnap.docs) {
      const orderData = orderDoc.data();
      const subtotal = orderData.subtotal !== undefined ? orderData.subtotal : (orderData.total || 0);
      const shipping_cost = orderData.shipping_cost !== undefined ? orderData.shipping_cost : 0;
      const shipping_total = orderData.shipping_total !== undefined ? orderData.shipping_total : shipping_cost;
      const grand_total = orderData.grand_total !== undefined ? orderData.grand_total : (orderData.total || 0);
      const fulfillment_type = orderData.fulfillment_type || (orderData.fulfillment_method === 'pickup' ? 'pickup' : 'shipping');
      const shipping_parish = orderData.shipping_parish || orderData.parish || '';

      await setDoc(doc(db, 'orders', orderDoc.id), {
        fulfillment_type,
        shipping_parish,
        shipping_cost,
        shipping_total,
        subtotal,
        grand_total,
        ...((fulfillment_type === 'shipping' && !orderData.shipping_address) ? {
          shipping_address: {
            line1: 'Migrated historical address',
            parish: shipping_parish || 'Kingston',
            phone: orderData.customerPhone || '876-000-0000'
          }
        } : {})
      }, { merge: true });
      count++;
    }
    console.log(`✅ Successfully migrated ${count} existing orders.`);
    console.log('🎉 Migration completed successfully!');
  }
}

run().catch(err => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
