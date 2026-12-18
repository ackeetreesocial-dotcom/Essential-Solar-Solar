import { useCart } from '../context/CartContext';
import { useStoreSettings } from '../context/StoreSettingsContext';
import { DEFAULT_GCT_RATE } from '../lib/storeConstants';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Package,
  FileText,
  Info,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import SEO from '../components/SEO';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const { inventoryManagementEnabled, storeConfig } = useStoreSettings();

  const gctRate =
    typeof storeConfig?.markets?.taxPercentage === 'number'
      ? storeConfig.markets.taxPercentage / 100
      : DEFAULT_GCT_RATE;
  const gctPercentLabel = Math.round(gctRate * 100);
  const estimatedTax = totalPrice * gctRate;
  const estimatedSubtotalWithTax = totalPrice + estimatedTax;

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] bg-[#EAE4D9] flex flex-col items-center justify-center p-4">
        <SEO
          title={inventoryManagementEnabled ? 'Your Shopping Cart' : 'Your Quote Request'}
          description="Review your selected Essential Solar Jamaica products and request a tailored quotation."
          canonicalPath="/cart"
          noindex
        />
        <div className="w-20 h-20 bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg flex items-center justify-center text-[#232522] mb-6">
          {inventoryManagementEnabled ? <ShoppingCart size={36} /> : <FileText size={36} />}
        </div>
        <h1 className="font-sans font-semibold text-3xl text-[#232522] mb-3 text-center tracking-[-0.02em]">
          {inventoryManagementEnabled
            ? 'Your cart is currently empty'
            : 'Your quote request is empty'}
        </h1>
        <p className="text-[#54524C] mb-8 max-w-sm text-center text-sm md:text-base leading-relaxed">
          {inventoryManagementEnabled
            ? "Looks like you haven't added anything to your cart yet. Browse our solar equipment catalogue to get started."
            : 'Add solar panels, inverters, batteries, or lighting to build a quote request for custom pricing.'}
        </p>
        <Link to="/shop" className="es-btn-primary px-8 py-3.5 rounded-md text-sm">
          {inventoryManagementEnabled ? 'Start Shopping' : 'Browse Products'}
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#EAE4D9] min-h-screen py-14">
      <SEO
        title={inventoryManagementEnabled ? 'Your Shopping Cart' : 'Your Quote Request'}
        description="Review your selected Essential Solar Jamaica products and request a tailored quotation."
        canonicalPath="/cart"
        noindex
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-sans font-semibold text-3xl md:text-4xl text-[#232522] tracking-[-0.02em] mb-6 pb-4 border-b border-[#D6CCB9]">
          {inventoryManagementEnabled ? 'Shopping basket' : 'Quote request'}{' '}
          <span className="text-[#54524C] text-lg font-normal">
            ({totalItems} {totalItems === 1 ? 'item' : 'items'})
          </span>
        </h1>

        {!inventoryManagementEnabled && (
          <div className="mb-8 p-4 rounded-lg bg-[#F7F4ED] border border-[#D6CCB9] flex items-start gap-3 text-sm text-[#54524C]">
            <Info size={18} className="text-[#785B32] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#232522]">Quote Mode Active:</span> Online
              purchasing is paused. Review your selected items below and submit a quote request—no
              payment is collected online.
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  className="bg-[#F7F4ED] p-5 rounded-lg border border-[#D6CCB9] flex flex-col md:flex-row items-center gap-6"
                >
                  <Link
                    to={`/product/${(item as any).originalProductId || item.id}`}
                    className="w-28 h-28 rounded-md overflow-hidden shrink-0 border border-[#D6CCB9] bg-[#EAE4D9]/55 flex items-center justify-center p-2"
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <Package size={28} className="text-[#54524C]" />
                    )}
                  </Link>

                  <div className="flex-1 text-center md:text-left min-w-0">
                    <span className="text-[11px] font-medium text-[#785B32] uppercase tracking-[0.08em]">
                      {(item.tags && item.tags[0]) || item.brand || 'Solar Equipment'}
                    </span>
                    <Link
                      to={`/product/${(item as any).originalProductId || item.id}`}
                      className="block mt-1"
                    >
                      <h2 className="font-sans font-semibold text-lg text-[#232522] hover:text-[#785B32] transition-colors">
                        {item.name}
                      </h2>
                    </Link>
                    <p className="text-[#54524C] text-xs mt-1 font-mono">
                      Ref: {item.id.toUpperCase()}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center bg-[#EAE4D9]/70 rounded-md border border-[#D6CCB9]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${item.name}`}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-2 text-[#232522] hover:bg-[#F7F4ED] transition-colors cursor-pointer"
                      >
                        <Minus size={15} />
                      </button>
                      <span className="w-9 text-center font-semibold text-sm text-[#232522] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${item.name}`}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-2 text-[#232522] hover:bg-[#F7F4ED] transition-colors cursor-pointer"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-xs font-semibold text-[#A63A32] hover:underline flex items-center gap-1 transition-colors mt-1 cursor-pointer"
                    >
                      <Trash2 size={12} />
                      Remove
                    </button>
                  </div>

                  <div className="text-center md:text-right shrink-0">
                    <p className="text-[11px] font-medium text-[#54524C] uppercase tracking-[0.06em] mb-0.5">
                      {inventoryManagementEnabled ? 'Subtotal' : 'Est. Subtotal'}
                    </p>
                    <p className="font-sans font-semibold text-xl text-[#232522] tabular-nums tracking-tight">
                      J${(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-[#785B32] underline underline-offset-4 font-semibold text-sm hover:text-[#232522] transition-colors mt-4 py-2"
            >
              <ArrowLeft size={18} />
              {inventoryManagementEnabled ? 'Continue Shopping' : 'Browse More Equipment'}
            </Link>
          </div>

          <aside className="sticky top-24">
            <div className="surface-dark bg-[#303A42] rounded-lg p-8 text-[#F7F4ED] border border-[#F7F4ED]/12">
              <h2 className="font-sans font-semibold text-2xl mb-6 border-b border-[#F7F4ED]/15 pb-4 text-[#F7F4ED]">
                {inventoryManagementEnabled ? 'Order Summary' : 'Quote Request Summary'}
              </h2>

              <div className="space-y-3.5 mb-7 text-sm">
                <div className="flex justify-between text-[#F7F4ED]/80">
                  <span>{inventoryManagementEnabled ? 'Subtotal' : 'Estimated Subtotal'}</span>
                  <span className="font-sans tabular-nums font-semibold text-[#F7F4ED]">
                    J${totalPrice.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-4 text-[#F7F4ED]/80">
                  <span>Delivery</span>
                  <span className="text-[#D4C3A6] text-xs font-medium text-right">
                    {inventoryManagementEnabled
                      ? 'Calculated at checkout'
                      : 'Calculated after quotation'}
                  </span>
                </div>
                <div className="flex justify-between text-[#F7F4ED]/80">
                  <span>Tax (GCT {gctPercentLabel}%)</span>
                  <span className="font-sans tabular-nums font-semibold text-[#F7F4ED]">
                    J${estimatedTax.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="border-t border-[#F7F4ED]/15 pt-5 mb-8">
                <div className="flex justify-between items-baseline gap-3">
                  <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#F7F4ED]/75">
                    {inventoryManagementEnabled ? 'Est. Total (excl. delivery)' : 'Est. Total (excl. delivery)'}
                  </span>
                  <span className="font-sans font-semibold text-2xl sm:text-[26px] text-[#F7F4ED] tabular-nums tracking-tight">
                    J${estimatedSubtotalWithTax.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-[#F7F4ED]/70 mt-1.5">
                  {inventoryManagementEnabled
                    ? 'Select your delivery parish or store pickup on the next step.'
                    : 'Delivery is calculated after quotation once your parish and site requirements are confirmed.'}
                </p>
              </div>

              <Link
                to="/checkout"
                onClick={() => {
                  if (typeof (window as any).logCustomTelemetry === 'function') {
                    (window as any).logCustomTelemetry('begin_checkout', {
                      value: totalPrice,
                      currency: 'JMD',
                      items: cart.map((item) => ({
                        item_id: item.id,
                        item_name: item.name,
                        price: item.price,
                        quantity: item.quantity,
                      })),
                    });
                  }
                }}
                className="w-full py-3.5 rounded-md text-sm font-medium bg-[#F7F4ED] text-[#232522] hover:bg-[#EAE4D9] transition-colors flex items-center justify-center gap-2"
              >
                <span>{inventoryManagementEnabled ? 'Checkout Now' : 'Request a Quote'}</span>
                <ArrowRight size={18} />
              </Link>

              <div className="mt-7 space-y-3 pt-5 border-t border-[#F7F4ED]/15">
                <div className="flex items-center gap-2.5 text-xs font-medium text-[#F7F4ED]/80">
                  <ShieldCheck size={16} className="text-[#B7A486]" />
                  <span>
                    {inventoryManagementEnabled
                      ? 'Secure SSL Transaction'
                      : 'No Online Payment Required'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-medium text-[#F7F4ED]/80">
                  <Truck size={16} className="text-[#B7A486]" />
                  <span>Islandwide Delivery Available (Quoted by Parish)</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
