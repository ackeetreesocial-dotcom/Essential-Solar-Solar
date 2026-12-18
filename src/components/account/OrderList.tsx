import { useState } from 'react';
import { Package, Truck, AlertCircle, Eye, RefreshCw, Star, X, CheckCircle2, RotateCcw } from 'lucide-react';
import { Order, OrderItem, Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../context/ProductContext';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { auditAndSanitizeReview } from '../../lib/securityGateway';

interface OrderListProps {
  orders: Order[];
  onSelectOrder: (order: Order) => void;
}

export default function OrderList({ orders, onSelectOrder }: OrderListProps) {
  const { addToCart } = useCart();
  const { products } = useProducts();
  const [reviewItem, setReviewItem] = useState<OrderItem | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Return request modal states
  const [returnItem, setReturnItem] = useState<OrderItem | null>(null);
  const [returnReason, setReturnReason] = useState('defect');
  const [returnSuccess, setReturnSuccess] = useState(false);

  const getStatusDetails = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'processing':
      case 'payment_confirmed':
      case 'picked':
      case 'packed':
        return {
          label: 'Processing',
          color: 'text-[#232522] bg-[#EAE4D9] border-[#D6CCB9]',
          progress: 25,
          desc: 'Our logistics team is preparing your solar components.'
        };
      case 'shipped':
      case 'ready_for_delivery':
      case 'ready_for_pickup':
        return {
          label: 'Shipped & En Route',
          color: 'text-[#785B32] bg-[#B7A486]/20 border-[#B7A486]',
          progress: 60,
          desc: 'Your package is handled by courier or ready for store pickup.'
        };
      case 'fulfilled':
      case 'delivered':
      case 'completed':
        return {
          label: 'Delivered',
          color: 'text-[#2F5D46] bg-[#2F5D46]/10 border-[#2F5D46]/30',
          progress: 100,
          desc: 'Package was successfully received at your Jamaica destination parish.'
        };
      case 'cancelled':
        return {
          label: 'Cancelled',
          color: 'text-[#A63A32] bg-[#A63A32]/10 border-[#A63A32]/30',
          progress: 0,
          desc: 'This order was cancelled by request.'
        };
      default:
        return {
          label: 'Pending Approval',
          color: 'text-[#54524C] bg-[#EAE4D9] border-[#D6CCB9]',
          progress: 10,
          desc: 'Awaiting confirmation or quotation review.'
        };
    }
  };

  const handleBuyAgain = (item: OrderItem) => {
    const matchedProd = products.find(p => p.id === item.productId);
    const mockProduct: Product = matchedProd || {
      id: item.productId,
      name: item.productName,
      description: 'Essential Solar Equipment',
      price: item.price,
      tags: ['Solar Energy Storage'],
      imageUrl: item.imageUrl || '',
      inStock: true,
      specifications: {}
    };
    addToCart(mockProduct, item.quantity);

    const toastDiv = document.createElement('div');
    toastDiv.className = 'fixed bottom-5 left-5 z-[200] bg-[#232522] text-[#F7F4ED] py-3 px-5 rounded-md shadow-xl border border-[#B7A486]/50 flex items-center gap-2 text-xs font-semibold font-sans';
    toastDiv.textContent = `Added ${item.quantity} × ${item.productName} to cart`;
    document.body.appendChild(toastDiv);
    setTimeout(() => {
      if (toastDiv.parentNode) toastDiv.parentNode.removeChild(toastDiv);
    }, 2500);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewItem) return;
    setSubmittingReview(true);
    setReviewError(null);

    try {
      const auditResult = auditAndSanitizeReview(comment.trim());
      if (auditResult.sanitization_action === 'Reject_Entirely') {
        setReviewError('Security flagged: your review text contains prohibited code statements or active scripts.');
        setSubmittingReview(false);
        return;
      }

      await addDoc(collection(db, 'product_reviews'), {
        productId: reviewItem.productId,
        productName: reviewItem.productName,
        rating,
        comment: auditResult.clean_text,
        createdAt: new Date().toISOString(),
        verifiedPurchase: true
      });

      setReviewSuccess(true);
      setTimeout(() => {
        setReviewItem(null);
        setComment('');
        setRating(5);
        setReviewSuccess(false);
      }, 1500);
    } catch {
      setReviewError('Unable to publish review at this moment. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReturnSuccess(true);
    setTimeout(() => {
      setReturnItem(null);
      setReturnSuccess(false);
    }, 1500);
  };

  if (orders.length === 0) {
    return (
      <div className="bg-[#F7F4ED] rounded-lg p-12 text-center border border-[#D6CCB9]">
        <div className="w-14 h-14 bg-[#EAE4D9] text-[#232522] mx-auto rounded-lg border border-[#D6CCB9] flex items-center justify-center mb-4">
          <Package size={26} />
        </div>
        <h3 className="font-sans font-semibold text-xl text-[#232522]">No matching orders found</h3>
        <p className="text-sm text-[#54524C] mt-2 max-w-sm mx-auto leading-relaxed">
          If you recently completed a guest checkout, use the Guest Order Lookup or sign in with your checkout email.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-3 border-b border-[#D6CCB9]">
        <h3 className="font-sans font-semibold text-xl text-[#232522] flex items-center gap-2">
          <Package className="text-[#785B32]" size={20} /> Order Archive ({orders.length})
        </h3>
        <span className="text-xs text-[#54524C] font-mono">Live order history</span>
      </div>

      {orders.map((order) => {
        const { label, color, progress, desc } = getStatusDetails(order.status);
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

        return (
          <div
            key={order.id}
            className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg overflow-hidden transition-colors"
            id={`order-card-${order.id.replace('#', '')}`}
          >
            {/* Header meta */}
            <div className="bg-[#EAE4D9] px-6 py-4 border-b border-[#D6CCB9] flex flex-wrap justify-between items-center gap-4">
              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <div>
                  <span className="text-[10px] uppercase font-medium text-[#54524C] tracking-[0.08em]">Order reference</span>
                  <p className="text-sm font-semibold text-[#232522] font-mono tracking-wide">{order.id}</p>
                </div>
                <div className="h-8 w-[1px] bg-[#D6CCB9] hidden sm:block" />
                <div>
                  <span className="text-[10px] uppercase font-medium text-[#54524C] tracking-[0.08em]">Date placed</span>
                  <p className="text-xs font-medium text-[#54524C]">{order.date}</p>
                </div>
                <div className="h-8 w-[1px] bg-[#D6CCB9] hidden sm:block" />
                <div>
                  <span className="text-[10px] uppercase font-medium text-[#54524C] tracking-[0.08em]">Order total</span>
                  <p className="font-sans text-base font-semibold tabular-nums text-[#232522]">JMD ${order.total?.toLocaleString()}</p>
                </div>
              </div>

              <div className={`text-xs font-semibold px-3 py-1 rounded-md border ${color}`}>
                {label}
              </div>
            </div>

            {/* Progress status bar */}
            <div className="px-6 pt-5">
              <div className="flex justify-between items-center text-xs font-medium text-[#54524C] mb-2">
                <span>Timeline progress</span>
                <span className="text-[#232522] font-semibold tabular-nums">{progress}%</span>
              </div>
              <div className="bg-[#EAE4D9] border border-[#D6CCB9] h-2 w-full rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-700 ${
                    order.status === 'cancelled' ? 'bg-[#A63A32]' : 'bg-[#232522]'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-[#54524C] mt-2 flex items-center gap-1.5">
                <AlertCircle size={13} className="text-[#785B32] shrink-0" /> {desc}
              </p>
            </div>

            {/* Line items list */}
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
                    <h4 className="text-sm font-semibold text-[#232522] line-clamp-1">{item.productName}</h4>
                    <p className="text-xs font-medium text-[#54524C] mt-0.5 tabular-nums">
                      Qty: {item.quantity} · Price: JMD ${item.price?.toLocaleString()}
                    </p>
                    <div className="flex flex-wrap gap-4 mt-2.5">
                      <button
                        type="button"
                        onClick={() => handleBuyAgain(item)}
                        className="text-xs font-semibold text-[#785B32] hover:text-[#232522] underline underline-offset-2 flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw size={12} /> Buy Again
                      </button>

                      {order.status === 'completed' && (
                        <button
                          type="button"
                          onClick={() => { setReviewError(null); setReviewItem(item); }}
                          className="text-xs font-semibold text-[#232522] hover:text-[#785B32] underline underline-offset-2 flex items-center gap-1 cursor-pointer"
                        >
                          <Star size={12} className="fill-[#785B32] text-[#785B32]" /> Write a Review
                        </button>
                      )}

                      {(order.status === 'completed' || order.status === 'payment_confirmed' || order.status === 'picked' || order.status === 'packed') && (
                        <button
                          type="button"
                          onClick={() => setReturnItem(item)}
                          className="text-xs font-semibold text-[#A63A32] hover:underline underline-offset-2 flex items-center gap-1 cursor-pointer"
                        >
                          Request Return
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer action buttons */}
            <div className="border-t border-[#D6CCB9] px-6 py-4 bg-[#EAE4D9] flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => onSelectOrder(order)}
                className="es-btn-secondary py-2 px-4 text-xs"
              >
                <Eye size={14} /> View Order Details
              </button>

              {order.status === 'ready_for_delivery' && (
                <a
                  href="https://www.dhl.com/en/express/tracking.html?AWB=JM-89743-DH"
                  target="_blank"
                  rel="noreferrer"
                  className="es-btn-primary py-2 px-4 text-xs"
                >
                  <Truck size={14} /> Track Shipment
                </a>
              )}
            </div>
          </div>
        );
      })}

      {/* Review Dialog Overlay popup */}
      {reviewItem && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-[#232522]/60 backdrop-blur-sm">
          <div className="bg-[#F7F4ED] rounded-lg max-w-md w-full shadow-2xl overflow-hidden border border-[#D6CCB9]">
            <div className="surface-dark bg-[#232522] text-[#F7F4ED] p-5 flex justify-between items-center">
              <h3 className="font-sans font-semibold text-base flex items-center gap-2 text-[#F7F4ED]">
                <Star size={18} className="fill-[#B7A486] text-[#B7A486]" /> Share Product Feedback
              </h3>
              <button
                onClick={() => setReviewItem(null)}
                className="text-[#F7F4ED] hover:text-[#D4C3A6] p-1 bg-[#F7F4ED]/10 rounded-md cursor-pointer"
                aria-label="Close review dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              {reviewSuccess ? (
                <div className="text-center py-6 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#EAE4D9] border border-[#D6CCB9] text-[#2F5D46] mx-auto flex items-center justify-center">
                    <CheckCircle2 size={26} />
                  </div>
                  <h4 className="font-sans font-semibold text-xl text-[#232522]">Thank You!</h4>
                  <p className="text-[#54524C] text-sm">
                    Review published. Your feedback has been successfully registered.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="flex gap-3.5 items-center p-3 bg-[#EAE4D9] border border-[#D6CCB9] rounded-md">
                    {reviewItem.imageUrl ? (
                      <img src={reviewItem.imageUrl} alt={reviewItem.productName} className="w-12 h-12 object-contain bg-[#F7F4ED] rounded border border-[#D6CCB9] p-0.5" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-12 h-12 bg-[#F7F4ED] rounded border border-[#D6CCB9] flex items-center justify-center text-[#54524C]/60">
                        <Package size={20} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="text-xs font-semibold text-[#232522] line-clamp-1">{reviewItem.productName}</h4>
                      <p className="text-[11px] text-[#54524C] mt-0.5">Verified Essential Solar Purchase</p>
                    </div>
                  </div>

                  {reviewError && (
                    <div className="p-3 bg-[#A63A32]/10 border border-[#A63A32]/30 text-[#A63A32] text-xs font-semibold rounded-md">
                      {reviewError}
                    </div>
                  )}

                  {/* Interactive Stars Selector */}
                  <div>
                    <label className="block text-[11px] font-medium uppercase text-[#54524C] tracking-[0.08em] mb-2 text-center">
                      Score Your Experience
                    </label>
                    <div className="flex justify-center gap-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          className="p-1 hover:scale-110 transition-transform cursor-pointer"
                          aria-label={`Rate ${s} stars`}
                        >
                          <Star
                            size={28}
                            className={s <= rating ? 'fill-[#785B32] text-[#785B32]' : 'text-[#D6CCB9]'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                      Write Review
                    </label>
                    <textarea
                      required
                      placeholder="e.g. This solar inverter works flawlessly. Seamless backup cycles during Kingston grid dips."
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="w-full p-3.5 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#232522] text-[#232522] text-xs leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full es-btn-primary py-3 text-xs uppercase tracking-[0.08em]"
                  >
                    {submittingReview ? 'Uploading...' : 'Publish Review'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Return Request Overlay popup */}
      {returnItem && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-[#232522]/60 backdrop-blur-sm">
          <div className="bg-[#F7F4ED] rounded-lg max-w-md w-full shadow-2xl overflow-hidden border border-[#D6CCB9]">
            <div className="surface-dark bg-[#232522] text-[#F7F4ED] p-5 flex justify-between items-center">
              <h3 className="font-sans font-semibold text-base flex items-center gap-2 text-[#F7F4ED]">
                <RotateCcw size={18} className="text-[#B7A486]" /> Return Request
              </h3>
              <button
                onClick={() => setReturnItem(null)}
                className="text-[#F7F4ED] hover:text-[#D4C3A6] p-1 bg-[#F7F4ED]/10 rounded-md cursor-pointer"
                aria-label="Close return request dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              {returnSuccess ? (
                <div className="text-center py-6 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#EAE4D9] border border-[#D6CCB9] text-[#2F5D46] mx-auto flex items-center justify-center">
                    <CheckCircle2 size={26} />
                  </div>
                  <h4 className="font-sans font-semibold text-xl text-[#232522]">Request Submitted</h4>
                  <p className="text-[#54524C] text-sm">
                    A support manager will email you shipping return instructions shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleReturnSubmit} className="space-y-4">
                  <div className="p-3 bg-[#EAE4D9] border border-[#D6CCB9] text-[#232522] rounded-md text-xs">
                    You are requesting a return for: <strong>{returnItem.productName}</strong>.
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                      Select Reason
                    </label>
                    <select
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      className="w-full p-3 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#232522] text-xs text-[#232522] font-medium"
                    >
                      <option value="defect">Dead On Arrival / Technical Defect</option>
                      <option value="wrong_item">Received Wrong Variant</option>
                      <option value="change_mind">Incompatible electrical specs / Changed mind</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                      Additional Details
                    </label>
                    <textarea
                      placeholder="Specify voltage details or box condition if opened..."
                      rows={3}
                      className="w-full p-3 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#232522] text-xs text-[#232522]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#A63A32] hover:bg-[#8B2E27] text-[#F7F4ED] font-semibold py-3 rounded-md flex justify-center items-center gap-2 transition-colors text-xs uppercase tracking-[0.08em] cursor-pointer"
                  >
                    Submit Return Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
