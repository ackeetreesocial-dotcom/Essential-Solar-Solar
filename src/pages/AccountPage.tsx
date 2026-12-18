import { useState, useEffect } from 'react';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import AuthContainer from '../components/account/AuthContainer';
import CustomerDashboard from '../components/account/CustomerDashboard';
import OrderDetailView from '../components/account/OrderDetailView';
import { Order } from '../types';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import SEO from '../components/SEO';

function isQuoteOrder(order: Order): boolean {
  return (
    order.orderType === 'quotation' ||
    String(order.id || '').toUpperCase().startsWith('ESQ-')
  );
}

function AccountPageContent() {
  const { customerUser, loading } = useCustomerAuth();
  const [guestOrder, setGuestOrder] = useState<Order | null>(null);
  const [signedInTrackedOrder, setSignedInTrackedOrder] = useState<Order | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const wishlistProductRedirect = queryParams.get('wishlist_add_redirect');
  const trackerMode = queryParams.get('track') === '1' || Boolean(queryParams.get('ref'));
  const trackerRef = queryParams.get('ref') || '';
  const trackerEmail = queryParams.get('email') || '';

  useEffect(() => {
    if (!customerUser || !trackerRef) return;
    let cancelled = false;
    const loadRef = async () => {
      try {
        const snap = await getDoc(doc(db, 'orders', trackerRef.trim()));
        if (!cancelled && snap.exists()) {
          setSignedInTrackedOrder({ ...snap.data(), id: snap.id } as Order);
        }
      } catch {
        // Signed-in user can still access their orders via the dashboard
      }
    };
    loadRef();
    return () => {
      cancelled = true;
    };
  }, [customerUser, trackerRef]);

  const handleBackFromGuest = () => setGuestOrder(null);
  const handleBackFromSignedInTracked = () => {
    setSignedInTrackedOrder(null);
    navigate('/account', { replace: true });
  };
  const handleLoginSuccess = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const handleWishlistItemView = (productId: string) => navigate(`/product/${productId}`);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[550px] bg-[#EAE4D9]">
        <Loader2 className="w-9 h-9 text-[#232522] animate-spin" />
        <span className="text-xs text-[#54524C] font-semibold mt-4">
          Connecting to Essential Solar Account...
        </span>
      </div>
    );
  }

  if (!customerUser) {
    if (guestOrder) {
      const quoteView = isQuoteOrder(guestOrder);
      return (
        <div className="bg-[#EAE4D9] min-h-[600px] py-12">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-6 p-4 bg-[#F7F4ED] text-[#232522] border border-[#D6CCB9] rounded-lg flex justify-between items-center flex-wrap gap-4">
              <div>
                <h1 className="font-sans font-semibold text-sm uppercase tracking-[0.10em] text-[#6B502B]">
                  {quoteView ? 'Quote Request Tracker' : 'Guest Order Tracker'}
                </h1>
                <p className="text-xs text-[#54524C] mt-1">
                  {quoteView
                    ? `Viewing quote request ${guestOrder.id}.`
                    : `Viewing order ${guestOrder.id}.`}
                </p>
              </div>
              <button
                type="button"
                onClick={handleBackFromGuest}
                className="es-btn-primary text-xs py-2 px-4 rounded-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={14} />{' '}
                {quoteView ? 'Back to Quote Tracker' : 'Back to Order Tracker'}
              </button>
            </div>

            <OrderDetailView order={guestOrder} onBack={handleBackFromGuest} />
          </div>
        </div>
      );
    }

    return (
      <div className="bg-[#EAE4D9] min-h-[650px] py-6 sm:py-12">
        <AuthContainer
          onGuestLookup={(order) => setGuestOrder(order)}
          onLoginSuccess={handleLoginSuccess}
          initialTrackerRef={trackerRef}
          initialTrackerEmail={trackerEmail}
          openInTrackerMode={trackerMode}
        />
      </div>
    );
  }

  if (signedInTrackedOrder) {
    return (
      <div className="bg-[#EAE4D9] min-h-[600px] py-12">
        <div className="max-w-6xl mx-auto px-4">
          <OrderDetailView
            order={signedInTrackedOrder}
            onBack={handleBackFromSignedInTracked}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#EAE4D9] min-h-[700px] py-6 sm:py-12">
      <CustomerDashboard
        onLogoutSuccess={() => {
          setGuestOrder(null);
          setSignedInTrackedOrder(null);
        }}
        initialProductIdForWishlistRedirect={wishlistProductRedirect}
        onViewProductLanding={handleWishlistItemView}
      />
    </div>
  );
}

export default function AccountPage() {
  return (
    <>
      <SEO
        title="Account & Quote Tracker"
        description="Sign in to your Essential Solar Jamaica account or track your quote request status."
        canonicalPath="/account"
        noindex
      />
      <AccountPageContent />
    </>
  );
}
