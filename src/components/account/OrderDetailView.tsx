import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CreditCard,
  Printer,
  MessageSquare,
  Building,
  Truck,
  Package
} from 'lucide-react';
import { Order, OrderItem, PickupLocation } from '../../types';
import OrderTrackingTimeline from './OrderTrackingTimeline';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { useSiteMedia } from '../../context/SiteMediaContext';
import { buildWhatsAppUrl } from '../../lib/storeConstants';

interface OrderDetailViewProps {
  order: Order;
  onBack: () => void;
}

export default function OrderDetailView({ order, onBack }: OrderDetailViewProps) {
  const { resolveSiteMedia } = useSiteMedia();
  const [pickups, setPickups] = useState<PickupLocation[]>([]);
  const isQuote =
    order.orderType === 'quotation' ||
    String(order.id || '').toUpperCase().startsWith('ESQ-');

  // Load available pickup storefront maps to resolve location properties
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'pickup_locations'), (snap) => {
      const parsed: PickupLocation[] = [];
      snap.forEach(d => parsed.push({ id: d.id, ...d.data() } as PickupLocation));
      setPickups(parsed);
    }, (err) => console.warn('Failed fetching storefronts for user:', err));
    return () => unsub();
  }, []);

  // Fallback items if none are supplied in order
  const lineItems: OrderItem[] = order.lineItems || [
    {
      id: `li-${order.id}-0`,
      productId: 'solar-box-1kw',
      productName: 'Solar Box – 1 kW',
      price: order.total / (order.items || 1),
      quantity: order.items || 1,
      imageUrl: ''
    }
  ];

  const subtotalValue = order.subtotal || order.total * 0.85;
  const taxesValue = order.taxes || order.total * 0.15;

  const handleDownloadInvoice = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - Essential Solar Jamaica ${order.id}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #232522; background: #F7F4ED; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #232522; padding-bottom: 20px; }
            .logo { height: 56px; }
            .title { color: #232522; font-size: 28px; font-weight: 600; }
            .meta { margin-top: 30px; display: flex; justify-content: space-between; font-size: 14px; }
            .table { width: 100%; border-collapse: collapse; margin-top: 30px; }
            .table th { background: #232522; color: #F7F4ED; text-align: left; padding: 12px; font-size: 14px; }
            .table td { padding: 12px; border-bottom: 1px solid #D6CCB9; font-size: 14px; }
            .totals { float: right; margin-top: 20px; text-align: right; font-size: 14px; }
            .totals table { border-collapse: collapse; }
            .totals td { padding: 6px 12px; }
            .footer { margin-top: 150px; text-align: center; font-size: 12px; border-top: 1px solid #D6CCB9; padding-top: 20px; color: #54524C; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <img src="${resolveSiteMedia('logo_sunburst')}" class="logo" alt="Essential Solar" />
              <p style="margin-top: 8px; font-size: 12px; color: #54524C;">23 Hope Road, Kingston 6, Jamaica</p>
            </div>
            <div>
              <p class="title">${isQuote ? 'QUOTE REQUEST SUMMARY' : 'OFFICIAL INVOICE'}</p>
              <p style="text-align: right; font-size: 14px; font-weight: bold;">${isQuote ? 'Quote Reference' : 'Order Reference'}: ${order.id}</p>
            </div>
          </div>
          <div class="meta">
            <div>
              <h3>${isQuote ? 'PREPARED FOR:' : 'BILL TO:'}</h3>
              <p><strong>${order.customerName}</strong></p>
              <p>${order.customerEmail}</p>
              <p>${order.fulfillment_type === 'pickup' ? 'Store Location Selection' : 'Jamaica Parish Delivery'}</p>
            </div>
            <div style="text-align: right">
              <h3>${isQuote ? 'QUOTE INFO:' : 'INVOICE INFO:'}</h3>
              <p>Date: ${order.date}</p>
              <p>${isQuote ? 'Payment: No payment taken' : 'Payment Mode: Credit Card (Verified Gateway)'}</p>
              <p>Status: <span style="color: ${isQuote ? '#785B32' : '#2F5D46'}; font-weight: bold;">${isQuote ? 'QUOTE REQUESTED' : 'PAID'}</span></p>
            </div>
          </div>
          <table class="table">
            <thead>
              <tr>
                <th>Product Description</th>
                <th>Price</th>
                <th style="text-align: center">Quantity</th>
                <th style="text-align: right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${lineItems.map(item => `
                <tr>
                  <td>${item.productName}</td>
                  <td>$${item.price?.toLocaleString()} JMD</td>
                  <td style="text-align: center">${item.quantity}</td>
                  <td style="text-align: right">$${(item.price * item.quantity)?.toLocaleString()} JMD</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="totals">
            <table>
              <tr>
                <td>Subtotal:</td>
                <td>$${(order.subtotal || subtotalValue)?.toLocaleString()} JMD</td>
              </tr>
              <tr>
                <td>Fulfillment (${order.fulfillment_type === 'pickup' ? 'Pickup' : 'Courier'}):</td>
                <td>$${(order.shipping_cost || 0)?.toLocaleString()} JMD</td>
              </tr>
              <tr>
                <td>GCT Tax (15%):</td>
                <td>$${(order.taxes || taxesValue)?.toLocaleString()} JMD</td>
              </tr>
              <tr style="font-weight: bold; font-size: 16px; border-top: 2px solid #232522;">
                <td>${isQuote ? 'Estimated total:' : 'Total paid:'}</td>
                <td>$${order.total?.toLocaleString()} JMD</td>
              </tr>
            </table>
          </div>
          <div class="footer">
            <p>${isQuote ? 'Thank you for requesting a quote from Essential Solar Jamaica!' : 'Thank you for purchasing clean energy solutions from Essential Solar Jamaica!'}</p>
            <p>© 2026 Essential Solar Systems Jamaica. All rights reserved.</p>
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const whatsappSupportUrl = buildWhatsAppUrl(
    `Hi Essential Solar Support! I have a question regarding ${isQuote ? 'quote request' : 'order'} reference: ${order.id}. Name: ${order.customerName} (${order.customerEmail}).`
  );

  return (
    <div className="space-y-8 font-sans text-left">

      {/* Header breadcrumb */}
      <div className="flex justify-between items-center pb-3 border-b border-[#D6CCB9]">
        <button
          onClick={onBack}
          className="text-xs font-semibold text-[#785B32] hover:text-[#232522] transition-colors flex items-center gap-1.5 cursor-pointer py-1.5 px-2.5 hover:bg-[#F7F4ED] rounded-md"
        >
          <ArrowLeft size={15} /> {isQuote ? 'Back to quote tracker' : 'Back to orders'}
        </button>
        <span className="text-[11px] uppercase tracking-[0.10em] text-[#54524C] font-medium">
          {isQuote ? 'Quote request details' : 'Secure order details'}
        </span>
      </div>

      {/* Main grids */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Main detail col (8 cols) */}
        <div className="lg:col-span-8 space-y-6">

          {/* Timeline tracking nodes card */}
          <OrderTrackingTimeline order={order} />

          {/* Line items list container */}
          <div className="bg-[#F7F4ED] rounded-lg border border-[#D6CCB9] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#D6CCB9] bg-[#EAE4D9]">
              <h4 className="font-sans font-semibold text-base text-[#232522]">
                {isQuote ? 'Quoted Equipment' : 'Order Items'}
              </h4>
            </div>

            <div className="p-6 divide-y divide-[#D6CCB9]">
              {lineItems.map((item) => (
                <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0 items-center">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-16 h-16 object-contain rounded-md bg-[#EAE4D9]/55 border border-[#D6CCB9] shrink-0 p-1"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-md bg-[#EAE4D9]/55 border border-[#D6CCB9] shrink-0 flex items-center justify-center text-[#54524C]/60">
                      <Package size={24} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h5 className="text-sm font-semibold text-[#232522] line-clamp-1">{item.productName}</h5>
                    <p className="text-xs text-[#54524C] mt-0.5 font-mono">Quantity: {item.quantity}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-sans text-base font-semibold tabular-nums text-[#232522]">
                      JMD ${(item.price * item.quantity)?.toLocaleString()}
                    </p>
                    <p className="text-xs text-[#54524C] mt-0.5 font-mono">
                      Each: JMD ${item.price?.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Calculations breakdown block */}
            <div className="p-6 bg-[#EAE4D9] border-t border-[#D6CCB9] text-xs text-right">
              <div className="space-y-2.5 max-w-sm ml-auto font-medium">
                <div className="flex justify-between text-[#54524C]">
                  <span>Subtotal:</span>
                  <span className="font-mono text-[#232522] font-semibold">
                    JMD ${order.subtotal?.toLocaleString() || subtotalValue?.toLocaleString()}
                  </span>
                </div>
                {order.discountCode && (
                  <div className="flex justify-between text-[#2F5D46] font-semibold">
                    <span>Discount Code ({order.discountCode}):</span>
                    <span className="font-mono">-JMD ${(order.discountAmount || 0).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#54524C]">
                  <span>Fulfillment ({order.fulfillment_type === 'pickup' ? 'Store Pickup' : 'Delivery'}):</span>
                  <span className="font-mono text-[#232522] font-semibold">
                    {order.fulfillment_type === 'pickup'
                      ? 'FREE'
                      : (order.shipping_cost || 0) === 0
                      ? isQuote
                        ? 'Calculated after quotation'
                        : 'FREE'
                      : `JMD $${order.shipping_cost?.toLocaleString()}`}
                  </span>
                </div>
                <div className="flex justify-between text-[#54524C]">
                  <span>GCT Sales Tax (15%):</span>
                  <span className="font-mono text-[#232522] font-semibold">
                    JMD ${order.taxes?.toLocaleString() || taxesValue?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-base font-sans font-semibold tabular-nums text-[#232522] border-t border-[#D6CCB9] pt-3">
                  <span>{isQuote ? 'Estimated total:' : 'Total settled:'}</span>
                  <span>JMD ${order.total?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Info panel sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-6">

          {/* Printable Invoice & WhatsApp Chat quick launches */}
          <div className="space-y-3">
            <button
              onClick={handleDownloadInvoice}
              className="w-full es-btn-primary py-3 text-sm"
            >
              <Printer size={16} /> {isQuote ? 'Printable Quote Summary' : 'Printable Sales Invoice'}
            </button>
            <a
              href={whatsappSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full es-btn-secondary py-3 text-sm inline-flex items-center justify-center gap-2"
            >
              <MessageSquare size={16} /> Contact WhatsApp Support
            </a>
          </div>

          {/* Delivery & Billing Address Card */}
          <div className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-6 space-y-6">

            {/* Fulfillment and address details */}
            <div>
              <div className="flex items-center gap-2 border-b border-[#D6CCB9] pb-3 mb-3">
                <span className="text-[#785B32]">
                  {order.fulfillment_type === 'pickup' ? <Building size={18} /> : <Truck size={18} />}
                </span>
                <h5 className="font-sans font-semibold text-sm text-[#232522]">
                  {order.fulfillment_type === 'pickup' ? 'Store Pickup Point' : 'Courier Delivery Info'}
                </h5>
              </div>
              <p className="text-xs font-semibold text-[#232522] mb-1">{order.customerName}</p>
              <p className="text-xs text-[#54524C] font-mono">{order.customerPhone || 'Kingston HQ Hub'}</p>

              {order.fulfillment_type === 'pickup' ? (
                <div className="text-xs text-[#54524C] mt-3 leading-relaxed space-y-1">
                  <p className="font-semibold text-[#232522]">Selected pickup location:</p>
                  <p className="font-semibold text-[#232522]">
                    {pickups.find(p => p.id === order.pickup_location_id)?.name || 'Essential Solar Kingston HQ'}
                  </p>
                  <p>{pickups.find(p => p.id === order.pickup_location_id)?.address || '23 Hope Road, Kingston 6, Jamaica'}</p>
                  <p className="text-[11px] text-[#785B32] font-mono mt-1.5 font-semibold uppercase tracking-wider">
                    Store self-collection
                  </p>
                </div>
              ) : (
                <div className="text-xs text-[#54524C] mt-3 leading-relaxed space-y-1">
                  <p className="font-semibold text-[#232522]">Delivery destination:</p>
                  <p className="font-medium text-[#232522]">
                    {order.fulfillmentLocation || (order as any).address || (order as any).shippingAddress || '23 Hope Road, Kingston 6 Dispatch'}
                  </p>
                  <p className="font-semibold text-[#232522]">
                    Parish: {order.shipping_parish || order.parish || 'Kingston & St. Andrew'}
                  </p>
                  <p className="text-[11px] text-[#785B32] font-mono mt-1.5 font-semibold uppercase tracking-wider">
                    Courier route active
                  </p>
                </div>
              )}
            </div>

            {/* Billing settlement method */}
            <div>
              <div className="flex items-center gap-2 border-b border-[#D6CCB9] pb-3 mb-3">
                <CreditCard size={18} className="text-[#785B32]" />
                <h5 className="font-sans font-semibold text-sm text-[#232522]">
                  {isQuote ? 'Quote Status' : 'Settlement Details'}
                </h5>
              </div>
              <div className="flex items-center gap-2.5 text-xs">
                <CreditCard className="text-[#54524C] shrink-0" size={16} />
                <div>
                  <p className="font-semibold text-[#232522]">
                    {isQuote ? 'No payment charged' : 'Card payment verified'}
                  </p>
                  <p className="text-[11px] text-[#54524C] mt-0.5 font-mono">Reference: {order.id}</p>
                </div>
              </div>
            </div>

          </div>

          {/* Info Banner */}
          <div className="surface-dark p-5 bg-[#303A42] text-[#F7F4ED] rounded-lg text-xs space-y-2 border border-[#F7F4ED]/12">
            <h5 className="font-sans font-semibold text-[#D4C3A6] text-sm">Jamaica Solar Logistics</h5>
            <p className="text-[#F7F4ED]/80 leading-relaxed">
              Orders requiring solar system installation undergo engineering checks before on-site dispatch.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
