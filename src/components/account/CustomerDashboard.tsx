import { useState, useEffect } from 'react';
import {
  Package, Heart, Settings, LogOut, Flame, Sparkles, MailOpen,
  X, ShieldCheck, Wallet, ClipboardList, MapPin, Inbox, Check
} from 'lucide-react';
import { useCustomerAuth, SimulatedEmail } from '../../context/CustomerAuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { Order } from '../../types';
import OrderList from './OrderList';
import OrderDetailView from './OrderDetailView';
import WishlistView from './WishlistView';
import AccountSettingsView from './AccountSettingsView';
import OrderTrackingTab from './OrderTrackingTab';

interface CustomerDashboardProps {
  onLogoutSuccess: () => void;
  initialProductIdForWishlistRedirect?: string | null;
  onViewProductLanding: (productId: string) => void;
}

export default function CustomerDashboard({
  onLogoutSuccess,
  initialProductIdForWishlistRedirect,
  onViewProductLanding
}: CustomerDashboardProps) {
  const {
    customerProfile,
    logoutCustomer,
    updateProfile,
    addAddress,
    updateAddress,
    deleteAddress,
    deleteCustomerAccount,
    addWishlistItem,
    removeWishlistItem,
    emails,
    clearEmailLogs
  } = useCustomerAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'wishlist' | 'settings'>('overview');
  const [ordersSubTab, setOrdersSubTab] = useState<'history' | 'tracking'>('history');
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Email outbox slider state
  const [showEmailOutbox, setShowEmailOutbox] = useState(false);
  const [activeOutboxMail, setActiveOutboxMail] = useState<SimulatedEmail | null>(null);

  // Initialize active tab redirection if wishlist requested specifically
  useEffect(() => {
    if (initialProductIdForWishlistRedirect) {
      setActiveTab('wishlist');

      // Auto-add product to wishlist if logged in and not already added
      if (customerProfile && !customerProfile.wishlist?.includes(initialProductIdForWishlistRedirect)) {
        addWishlistItem(initialProductIdForWishlistRedirect).then(() => {
          const currentUrl = new URL(window.location.href);
          currentUrl.searchParams.delete('wishlist_add_redirect');
          window.history.replaceState(null, '', currentUrl.pathname + currentUrl.search);
        }).catch((err) => {
          console.error('Failed auto-adding redirected item:', err);
        });
      }
    }
  }, [initialProductIdForWishlistRedirect, customerProfile, addWishlistItem]);

  // Real-time or snapshot fetch of orders matching email
  useEffect(() => {
    if (!customerProfile?.email) return;

    async function fetchCustomerOrders() {
      setOrdersLoading(true);
      try {
        const q = query(
          collection(db, 'orders'),
          where('customerEmail', '==', customerProfile.email.toLowerCase().trim())
        );
        const snap = await getDocs(q);
        const list: Order[] = [];
        snap.forEach((doc) => {
          list.push({ ...doc.data(), id: doc.id } as Order);
        });

        // Sort descending by placement or date
        list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setOrders(list);

        // Sync spent totals and orders count with active profile securely
        const spentVal = list.reduce((acc, o) => acc + (o.status !== 'cancelled' ? o.total : 0), 0);
        const latestOrderDate = list[0]?.date || 'None';

        if (customerProfile.spent !== spentVal || customerProfile.orders !== list.length) {
          updateProfile({
            orders: list.length,
            spent: spentVal,
            lastOrder: latestOrderDate
          });
        }
      } catch (err) {
        console.error('Error retrieving client order history logs:', err);
      } finally {
        setOrdersLoading(false);
      }
    }

    fetchCustomerOrders();
  }, [customerProfile?.email, activeTab]);

  const handleSignOut = async () => {
    await logoutCustomer();
    onLogoutSuccess();
  };

  if (!customerProfile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-10 h-10 border-4 border-[#232522] border-t-[#785B32] rounded-full animate-spin" />
        <p className="text-xs text-[#54524C] font-semibold mt-4 font-sans">
          Connecting to your secure Customer Portal...
        </p>
      </div>
    );
  }

  const streakDays = 3;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 md:py-10 font-sans relative min-h-[700px]">

      {/* Overall grid layout (sidebar + dashboard workspace) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* SIDEBAR NAVIGATION PANEL (3 cols) */}
        <div className="lg:col-span-3 bg-[#F7F4ED] rounded-lg border border-[#D6CCB9] p-6 space-y-6">

          {/* Avatar and Welcome Card */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-[#D6CCB9]">
            <div className="w-12 h-12 bg-[#232522] text-[#B7A486] font-bodoni font-semibold text-xl flex items-center justify-center rounded-lg relative uppercase shrink-0">
              {customerProfile.firstName?.charAt(0) || customerProfile.name.charAt(0)}
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#785B32] text-[#F7F4ED] flex items-center justify-center rounded-full">
                <Check size={10} strokeWidth={3} />
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-[#54524C] font-medium uppercase tracking-[0.08em]">Jamaica Customer</p>
              <h3 className="font-sans font-semibold text-[#232522] text-base line-clamp-1">
                {customerProfile.firstName} {customerProfile.lastName}
              </h3>
            </div>
          </div>

          {/* Navigation Items list */}
          <nav className="space-y-1.5">
            {[
              { key: 'overview', label: 'Dashboard Hub', icon: Sparkles },
              { key: 'orders', label: 'My Order Archive', icon: Package, badge: orders.length },
              { key: 'wishlist', label: 'My Saved Items', icon: Heart, badge: customerProfile.wishlist?.length || 0 },
              { key: 'settings', label: 'Portal Settings', icon: Settings }
            ].map((tab) => {
              const IconComp = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => {
                    setActiveTab(tab.key as any);
                    setSelectedOrder(null);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-md text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                    isActive
                      ? 'surface-dark bg-[#232522] text-[#F7F4ED]'
                      : 'text-[#54524C] hover:text-[#232522] hover:bg-[#EAE4D9]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <IconComp size={15} className={isActive ? 'text-[#B7A486]' : 'text-[#54524C]'} />
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge != null && tab.badge > 0 && (
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-normal tabular-nums ${
                      isActive ? 'bg-[#785B32] text-[#F7F4ED]' : 'bg-[#EAE4D9] text-[#232522] border border-[#D6CCB9]'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3.5 py-3 text-[#A63A32] hover:bg-[#A63A32]/10 rounded-md text-xs font-semibold uppercase tracking-[0.06em] transition-colors mt-4 cursor-pointer"
            >
              <LogOut size={15} />
              <span>Log out</span>
            </button>
          </nav>

          {/* SIMULATED EMAIL floating launcher on sidebar */}
          <div className="pt-4 border-t border-[#D6CCB9]">
            <button
              onClick={() => setShowEmailOutbox(true)}
              className="w-full bg-[#EAE4D9] hover:bg-[#DFD7C8] text-[#232522] border border-[#D6CCB9] text-xs font-semibold uppercase tracking-[0.06em] py-3 rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <MailOpen size={14} className="text-[#785B32]" />
              <span>Open Email Box ({emails.length})</span>
            </button>
          </div>

        </div>

        {/* WORKSPACE AREA (9 cols) */}
        <div className="lg:col-span-9">

          {/* TAB: OVERVIEW HUB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">

              {/* Top welcome banner */}
              <div className="surface-dark bg-[#232522] border border-[#F7F4ED]/10 rounded-lg p-6 md:p-8 text-[#F7F4ED] flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="max-w-lg space-y-2">
                  <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6]">
                    Customer Account
                  </span>
                  <h2 className="font-sans font-semibold text-2xl md:text-3xl tracking-tight leading-tight text-[#F7F4ED]">
                    Welcome back, {customerProfile.firstName}
                  </h2>
                  <p className="text-xs text-[#F7F4ED]/75 leading-relaxed">
                    Review your order history, verify shipping timelines, and manage your saved Jamaica delivery addresses.
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-3 bg-[#303A42] border border-[#F7F4ED]/12 px-5 py-3.5 rounded-md">
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-medium text-[#D4C3A6] tracking-[0.10em]">Active Member</span>
                    <p className="font-sans font-semibold text-lg text-[#F7F4ED] flex items-center gap-1.5 justify-center mt-0.5 tabular-nums">
                      <Flame size={16} className="text-[#B7A486]" /> {streakDays} Day Streak
                    </p>
                  </div>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Metric 1: Orders Count */}
                <div className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-6 relative overflow-hidden">
                  <div className="flex items-start justify-between">
                    <span className="text-[11px] uppercase font-medium text-[#54524C] tracking-[0.08em] block">
                      Completed Orders
                    </span>
                    <Package size={18} className="text-[#785B32]" />
                  </div>
                  <p className="font-bodoni font-semibold tabular-nums text-4xl text-[#232522] mt-2 tracking-tight">
                    {ordersLoading ? '...' : orders.length}
                  </p>
                  <p className="text-xs text-[#54524C] mt-1.5">
                    Last dispatch: <span className="font-semibold text-[#232522]">{customerProfile.lastOrder || 'None'}</span>
                  </p>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[#785B32] hover:text-[#232522] underline underline-offset-2 mt-4 border-t border-[#D6CCB9] pt-3 w-full text-left flex items-center justify-between cursor-pointer"
                  >
                    <span>View Order Archive</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                {/* Metric 2: Total Spent */}
                <div className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-6 relative overflow-hidden">
                  <div className="flex items-start justify-between">
                    <span className="text-[11px] uppercase font-medium text-[#54524C] tracking-[0.08em] block">
                      Net Investments
                    </span>
                    <Wallet size={18} className="text-[#785B32]" />
                  </div>
                  <p className="font-bodoni font-semibold tabular-nums text-3xl md:text-4xl text-[#232522] mt-2 tracking-tight">
                    JMD ${customerProfile.spent?.toLocaleString() || 0}
                  </p>
                  <p className="text-xs text-[#54524C] mt-1.5">
                    Total solar equipment &amp; energy savings active
                  </p>
                  <div className="text-xs text-[#232522] font-semibold mt-4 border-t border-[#D6CCB9] pt-3 flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-[#2F5D46]" /> Verified Essential Solar Member
                  </div>
                </div>

              </div>

              {/* Recent Orders Overview drawer */}
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#D6CCB9] pb-3">
                  <h3 className="font-sans font-semibold text-[#232522] text-lg">
                    Recent Dispatches
                  </h3>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[#785B32] hover:text-[#232522] underline underline-offset-2 cursor-pointer"
                  >
                    View All Orders Archive
                  </button>
                </div>

                {ordersLoading ? (
                  <div className="py-6 text-center">
                    <div className="w-6 h-6 border-2 border-[#232522] border-t-[#785B32] rounded-full animate-spin mx-auto" />
                  </div>
                ) : orders.length === 0 ? (
                  <div className="bg-[#F7F4ED] rounded-lg p-8 text-center border border-[#D6CCB9]">
                    <p className="text-sm text-[#54524C]">
                      No matching transactional history logs yet. Explore our shop to start your solar build.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.slice(0, 1).map(order => (
                      <div
                        key={order.id}
                        className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-5 flex justify-between items-center flex-wrap gap-4"
                      >
                        <div>
                          <p className="text-[10px] uppercase font-medium text-[#54524C] tracking-[0.08em]">Ref ID</p>
                          <h4 className="text-sm font-semibold text-[#232522] font-mono">{order.id}</h4>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-medium text-[#54524C] tracking-[0.08em]">Dated</p>
                          <h4 className="text-xs text-[#54524C] font-medium">{order.date}</h4>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-medium text-[#54524C] tracking-[0.08em]">Status</p>
                          <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded bg-[#EAE4D9] border border-[#D6CCB9] text-[#232522] mt-0.5">
                            {order.status}
                          </span>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-medium text-[#54524C] tracking-[0.08em]">Total</p>
                          <h4 className="font-bodoni text-base font-semibold tabular-nums text-[#232522]">
                            JMD ${order.total?.toLocaleString()}
                          </h4>
                        </div>
                        <button
                          onClick={() => { setSelectedOrder(order); setActiveTab('orders'); }}
                          className="text-xs font-semibold text-[#785B32] hover:text-[#232522] underline underline-offset-2 cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB: ORDERS ARCHIVE LIST */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Internal Sub-Tabs inside the Orders section */}
              {!selectedOrder && (
                <div className="flex border-b border-[#D6CCB9] gap-6">
                  <button
                    onClick={() => setOrdersSubTab('history')}
                    className={`pb-3 text-xs font-semibold uppercase tracking-[0.08em] relative transition-colors flex items-center gap-1.5 cursor-pointer ${
                      ordersSubTab === 'history' ? 'text-[#232522]' : 'text-[#54524C] hover:text-[#232522]'
                    }`}
                  >
                    <ClipboardList size={14} className={ordersSubTab === 'history' ? 'text-[#785B32]' : 'text-[#54524C]'} />
                    Order History
                    {ordersSubTab === 'history' && (
                      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#785B32]" />
                    )}
                  </button>
                  <button
                    onClick={() => setOrdersSubTab('tracking')}
                    className={`pb-3 text-xs font-semibold uppercase tracking-[0.08em] relative transition-colors flex items-center gap-1.5 cursor-pointer ${
                      ordersSubTab === 'tracking' ? 'text-[#232522]' : 'text-[#54524C] hover:text-[#232522]'
                    }`}
                  >
                    <MapPin size={14} className={ordersSubTab === 'tracking' ? 'text-[#785B32]' : 'text-[#54524C]'} />
                    Live Shipment Tracker
                    {ordersSubTab === 'tracking' && (
                      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#785B32]" />
                    )}
                  </button>
                </div>
              )}

              {selectedOrder ? (
                <OrderDetailView
                  order={selectedOrder}
                  onBack={() => setSelectedOrder(null)}
                />
              ) : ordersSubTab === 'history' ? (
                <OrderList
                  orders={orders}
                  onSelectOrder={(order) => setSelectedOrder(order)}
                />
              ) : (
                <OrderTrackingTab
                  orders={orders}
                  onSelectOrder={(order) => {
                    setSelectedOrder(order);
                    setOrdersSubTab('history');
                  }}
                />
              )}
            </div>
          )}

          {/* TAB: WISHLIST BOOKMARKS */}
          {activeTab === 'wishlist' && (
            <WishlistView
              wishlistIds={customerProfile.wishlist || []}
              onRemoveItem={(productId) => removeWishlistItem(productId)}
              onViewProduct={(productId) => onViewProductLanding(productId)}
            />
          )}

          {/* TAB: ACC PORTAL SETTINGS */}
          {activeTab === 'settings' && (
            <AccountSettingsView
              profile={customerProfile}
              onUpdateProfile={updateProfile}
              onAddAddress={addAddress}
              onUpdateAddress={updateAddress}
              onDeleteAddress={deleteAddress}
              onDeleteAccount={deleteCustomerAccount}
            />
          )}

        </div>

      </div>

      {/* REVERSIBLE OUTBOX EMAIL PREVIEW DRAWER SLIDER POPUP (Right Edge) */}
      {showEmailOutbox && (
        <div className="fixed inset-0 z-[180] flex justify-end font-sans">

          <div className="absolute inset-0 bg-[#232522]/60 backdrop-blur-sm" onClick={() => setShowEmailOutbox(false)} />

          <div className="relative w-full max-w-md bg-[#F7F4ED] h-full shadow-2xl flex flex-col justify-between overflow-hidden border-l border-[#D6CCB9]">

            {/* Header portion */}
            <div className="surface-dark bg-[#232522] text-[#F7F4ED] p-5 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-sans font-semibold text-base flex items-center gap-2 text-[#F7F4ED]">
                  <MailOpen className="text-[#B7A486]" size={18} /> Account Notification Outbox
                </h3>
                <p className="text-[10px] text-[#D4C3A6] mt-1 uppercase tracking-[0.10em] font-medium">
                  Inspect triggered system notices
                </p>
              </div>
              <button
                onClick={() => setShowEmailOutbox(false)}
                className="p-1.5 text-[#F7F4ED] hover:text-[#D4C3A6] bg-[#F7F4ED]/10 rounded-md cursor-pointer transition-colors"
                aria-label="Close email outbox"
              >
                <X size={18} />
              </button>
            </div>

            {/* Email ledger block */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-[#D6CCB9]">
                <span className="text-[10px] uppercase font-medium text-[#54524C] tracking-[0.08em]">
                  Ledger history ({emails.length})
                </span>
                {emails.length > 0 && (
                  <button
                    onClick={clearEmailLogs}
                    className="text-[11px] font-semibold text-[#A63A32] hover:underline cursor-pointer"
                  >
                    Clear Logs
                  </button>
                )}
              </div>

              {emails.length === 0 ? (
                <div className="text-center py-12">
                  <Inbox size={28} className="mx-auto text-[#54524C]" />
                  <p className="text-xs text-[#54524C] mt-3 font-medium">
                    No emails dispatched in this session log.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {emails.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => setActiveOutboxMail(m)}
                      className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        activeOutboxMail?.id === m.id
                          ? 'border-[#232522] bg-[#EAE4D9]'
                          : 'border-[#D6CCB9] hover:border-[#232522]/40 bg-[#F7F4ED]'
                      }`}
                    >
                      <div className="flex justify-between text-[10px] font-medium tracking-[0.06em] uppercase text-[#54524C] mb-1">
                        <span>{m.type} notice</span>
                        <span>{m.timestamp}</span>
                      </div>
                      <h4 className="text-xs font-semibold text-[#232522] line-clamp-1">{m.subject}</h4>
                      <p className="text-[11px] text-[#54524C] mt-0.5 line-clamp-1">To: {m.to}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Email preview area */}
            {activeOutboxMail && (
              <div className="h-[45%] bg-[#EAE4D9] border-t border-[#D6CCB9] p-4 overflow-y-auto flex flex-col shrink-0">
                <div className="flex justify-between items-start border-b border-[#D6CCB9] pb-2 mb-3">
                  <div>
                    <h5 className="text-xs font-semibold text-[#232522]">{activeOutboxMail.subject}</h5>
                    <p className="text-[10px] text-[#54524C] font-medium mt-0.5">To: {activeOutboxMail.to}</p>
                  </div>
                  <button
                    onClick={() => setActiveOutboxMail(null)}
                    className="text-[11px] font-semibold text-[#785B32] hover:text-[#232522] underline cursor-pointer"
                  >
                    Minimize
                  </button>
                </div>

                <div className="bg-[#F7F4ED] p-4 rounded-md border border-[#D6CCB9] flex-1 whitespace-pre-wrap font-mono text-[11px] text-[#232522] leading-relaxed">
                  {activeOutboxMail.body}
                </div>
              </div>
            )}

            {/* Footer info */}
            <div className="p-4 bg-[#EAE4D9] border-t border-[#D6CCB9] shrink-0 text-[11px] text-[#54524C] text-center">
              Essential Solar customer notifications preview archive.
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
