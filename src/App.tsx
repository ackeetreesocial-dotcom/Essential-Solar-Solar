/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { OrderProvider } from './context/OrderContext';
import { DiscountProvider } from './context/DiscountContext';
import { ProductProvider } from './context/ProductContext';
import { InventoryProvider } from './context/InventoryContext';
import { CustomerProvider } from './context/CustomerContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { CustomerAuthProvider } from './context/CustomerAuthContext';
import { StoreSettingsProvider } from './context/StoreSettingsContext';
import { SiteMediaProvider } from './context/SiteMediaContext';
import { Layout } from './components/Layout';
import CookieConsent from './components/CookieConsent';
import ErrorBoundary from './components/ErrorBoundary';
import SEO from './components/SEO';

// Essential Solar Public Pages
import Home from './pages/Home';
import Residential from './pages/Residential';
import Commercial from './pages/Commercial';
import BatteryPage from './pages/Battery';
import Financing from './pages/Financing';
import CaseStudies from './pages/CaseStudies';
import Services from './pages/Services';
import About from './pages/About';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import BookConsultation from './pages/BookConsultation';

// E-Commerce & Account Pages
import Shop from './pages/Shop';
import SolarSolutions from './pages/SolarSolutions';
import ProductDetail from './pages/ProductDetail';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AccountPage from './pages/AccountPage';
import Support from './pages/Support';
import NotFound from './pages/NotFound';

// Admin Imports
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import AdminReports from './pages/admin/Reports';
import AdminProducts from './pages/admin/Products';
import AdminOrders from './pages/admin/Orders';
import AdminCustomers from './pages/admin/Customers';
import AdminCollections from './pages/admin/Collections';
import CollectionEditor from './pages/admin/CollectionEditor';
import AdminTags from './pages/admin/Tags';
import AdminDiscounts from './pages/admin/Discounts';
import DiscountDetail from './pages/admin/DiscountDetail';
import AdminSettings from './pages/admin/Settings';
import ProductEditor from './pages/admin/ProductEditor';
import OrderDetail from './pages/admin/OrderDetail';
import AdminInventory from './pages/admin/Inventory';
import AdminNotifications from './pages/admin/Notifications';
import AdminShipping from './pages/admin/Shipping';
import AdminInvoices from './pages/admin/Invoices';
import AdminMediaLibrary from './pages/admin/MediaLibrary';
import AdminLeads from './pages/admin/Leads';
import AdminReviews from './pages/admin/Reviews';
import AdminSuppliers from './pages/admin/Suppliers';
import AdminPurchaseOrders from './pages/admin/PurchaseOrders';
import AdminInstallations from './pages/admin/Installations';
import AdminWarranties from './pages/admin/Warranties';
import AdminFinancing from './pages/admin/Financing';
import AdminReturns from './pages/admin/Returns';
import AdminAbandonedCarts from './pages/admin/AbandonedCarts';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
}

function StorefrontWrapper({
  children,
  editorial = false,
}: {
  children: React.ReactNode;
  editorial?: boolean;
}) {
  return (
    <Layout editorial={editorial}>
      <div className="pt-20 md:pt-24">{children}</div>
    </Layout>
  );
}

function AppContent() {
  const location = useLocation();
  const isAdmin =
    location.pathname === '/solaradmin' || location.pathname.startsWith('/solaradmin/');

  if (isAdmin) {
    return (
      <AdminLayout>
        <SEO
          title="Admin Portal"
          description="Essential Solar Jamaica administration dashboard."
          noindex
        />
        <Routes>
          <Route path="/solaradmin" element={<AdminDashboard />} />
          <Route path="/solaradmin/reports" element={<AdminReports />} />
          <Route path="/solaradmin/products" element={<AdminProducts />} />
          <Route path="/solaradmin/products/new" element={<ProductEditor />} />
          <Route path="/solaradmin/products/:id" element={<ProductEditor />} />
          <Route path="/solaradmin/orders" element={<AdminOrders />} />
          <Route path="/solaradmin/orders/:id" element={<OrderDetail />} />
          <Route path="/solaradmin/collections" element={<AdminCollections />} />
          <Route path="/solaradmin/collections/tags" element={<AdminTags />} />
          <Route path="/solaradmin/collections/new" element={<CollectionEditor />} />
          <Route path="/solaradmin/collections/:id" element={<CollectionEditor />} />
          <Route path="/solaradmin/inventory" element={<AdminInventory />} />
          <Route path="/solaradmin/customers" element={<AdminCustomers />} />
          <Route path="/solaradmin/leads" element={<AdminLeads />} />
          <Route path="/solaradmin/reviews" element={<AdminReviews />} />
          <Route path="/solaradmin/discounts" element={<AdminDiscounts />} />
          <Route path="/solaradmin/discounts/:id" element={<DiscountDetail />} />
          <Route path="/solaradmin/notifications" element={<AdminNotifications />} />
          <Route path="/solaradmin/shipping" element={<AdminShipping />} />
          <Route path="/solaradmin/analytics" element={<AdminReports />} />
          <Route path="/solaradmin/invoices" element={<AdminInvoices />} />
          <Route path="/solaradmin/suppliers" element={<AdminSuppliers />} />
          <Route path="/solaradmin/purchase-orders" element={<AdminPurchaseOrders />} />
          <Route path="/solaradmin/installations" element={<AdminInstallations />} />
          <Route path="/solaradmin/warranties" element={<AdminWarranties />} />
          <Route path="/solaradmin/financing" element={<AdminFinancing />} />
          <Route path="/solaradmin/returns" element={<AdminReturns />} />
          <Route path="/solaradmin/abandoned-carts" element={<AdminAbandonedCarts />} />
          <Route path="/solaradmin/media" element={<AdminMediaLibrary />} />
          <Route path="/solaradmin/settings" element={<AdminSettings />} />
          <Route path="/solaradmin/*" element={<AdminDashboard />} />
        </Routes>
      </AdminLayout>
    );
  }

  return (
    <>
      <Routes>
        {/* Essential Solar Core Pages (each renders <Layout>) */}
        <Route path="/" element={<Home />} />
        <Route path="/residential" element={<Residential />} />
        <Route path="/commercial" element={<Commercial />} />
        <Route path="/battery" element={<BatteryPage />} />
        <Route path="/financing" element={<Financing />} />
        <Route path="/services" element={<Services />} />
        <Route path="/case-studies" element={<CaseStudies />} />
        <Route path="/past-installations" element={<Navigate to="/case-studies" replace />} />
        <Route path="/about" element={<About />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/book" element={<BookConsultation />} />

        {/* Legacy Essential Solar Route Redirects */}
        <Route path="/about-us" element={<Navigate to="/about" replace />} />
        <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
        <Route path="/products" element={<Navigate to="/shop" replace />} />
        <Route path="/products/ols/products" element={<Navigate to="/shop" replace />} />
        <Route path="/products/ols/products/pv-solar-system-for-homes" element={<Navigate to="/residential" replace />} />
        <Route path="/products/ols/products/pv-solar-system-for-business" element={<Navigate to="/commercial" replace />} />
        <Route path="/products/ols/cart" element={<Navigate to="/cart" replace />} />
        <Route path="/m/account" element={<Navigate to="/account" replace />} />
        <Route path="/m/orders" element={<Navigate to="/account" replace />} />
        <Route path="/m/create-account" element={<Navigate to="/account" replace />} />
        <Route path="/m/bookings" element={<Navigate to="/book" replace />} />
        <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
        <Route path="/terms-and-conditions" element={<Navigate to="/terms" replace />} />

        {/* E-Commerce & Account Pages (editorial brand theme) */}
        <Route path="/shop" element={<StorefrontWrapper editorial><Shop /></StorefrontWrapper>} />
        <Route path="/product/:id" element={<StorefrontWrapper editorial><ProductDetail /></StorefrontWrapper>} />
        <Route path="/cart" element={<StorefrontWrapper editorial><CartPage /></StorefrontWrapper>} />
        <Route path="/checkout" element={<StorefrontWrapper editorial><CheckoutPage /></StorefrontWrapper>} />
        <Route path="/account" element={<StorefrontWrapper editorial><AccountPage /></StorefrontWrapper>} />

        {/* Non-Commerce Quote & Policy Pages (editorial brand theme) */}
        <Route path="/solar" element={<StorefrontWrapper editorial><SolarSolutions /></StorefrontWrapper>} />
        <Route path="/solar-packages" element={<Navigate to="/solar" replace />} />
        <Route path="/quote" element={<Navigate to="/solar" replace />} />
        <Route path="/warranty" element={<StorefrontWrapper editorial><Support /></StorefrontWrapper>} />
        <Route path="/delivery" element={<StorefrontWrapper editorial><Support /></StorefrontWrapper>} />
        <Route path="/returns" element={<StorefrontWrapper editorial><Support /></StorefrontWrapper>} />
        <Route path="/privacy" element={<StorefrontWrapper editorial><Support /></StorefrontWrapper>} />
        <Route path="/terms" element={<StorefrontWrapper editorial><Support /></StorefrontWrapper>} />
        <Route path="*" element={<Layout><NotFound /></Layout>} />
      </Routes>
      <CookieConsent />
    </>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <StoreSettingsProvider>
        <SiteMediaProvider>
          <CustomerAuthProvider>
            <ProductProvider>
              <InventoryProvider>
                <CartProvider>
                  <OrderProvider>
                    <DiscountProvider>
                      <CustomerProvider>
                        <BrowserRouter>
                          <ScrollToTop />
                          <ErrorBoundary>
                            <AppContent />
                          </ErrorBoundary>
                        </BrowserRouter>
                      </CustomerProvider>
                    </DiscountProvider>
                  </OrderProvider>
                </CartProvider>
              </InventoryProvider>
            </ProductProvider>
          </CustomerAuthProvider>
        </SiteMediaProvider>
      </StoreSettingsProvider>
    </AdminAuthProvider>
  );
}
