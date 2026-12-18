import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Phone, MapPin, Mail, MessageSquare, ShoppingCart, User, Instagram, Youtube } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { useStoreSettings } from '../context/StoreSettingsContext';
import { useSiteMedia } from '../context/SiteMediaContext';
import { useAdminAuth } from '../context/AdminAuthContext';
import { openCookiePreferences } from '../lib/consent';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Residential', path: '/residential' },
  { name: 'Commercial', path: '/commercial' },
  { name: 'Battery Backup', path: '/battery' },
  { name: 'Financing', path: '/financing' },
  { name: 'Shop', path: '/shop' },
  { name: 'About', path: '/about' },
];

export function Navbar({ transparent: _transparent = false }: { transparent?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { totalItems } = useCart();
  const { customerUser } = useCustomerAuth();
  const { inventoryManagementEnabled } = useStoreSettings();
  const { resolveSiteMedia } = useSiteMedia();
  const brandLogo = resolveSiteMedia('logo_sunburst');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`es-nav-focus fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b border-[#D6CCB9] ${
        scrolled ? 'bg-[#F7F4ED]/98 backdrop-blur-md shadow-xs py-1.5 md:py-2' : 'bg-[#F7F4ED]/95 backdrop-blur-sm py-2 md:py-2.5'
      }`}
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="flex justify-between items-center gap-3 lg:gap-4">
          <Link to="/" className="flex items-center py-0.5 pr-2 shrink-0" aria-label="Essential Solar Jamaica Home">
            <img
              src={brandLogo}
              alt="Essential Solar Jamaica"
              width={128}
              height={88}
              decoding="async"
              className="h-[64px] sm:h-20 md:h-[88px] w-auto object-contain mix-blend-multiply"
              referrerPolicy="no-referrer"
            />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-3.5 xl:gap-6">
            {navLinks.map((link) => {
              const isActive =
                location.pathname === link.path ||
                (link.path === '/shop' && location.pathname.startsWith('/product'));

              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-[14px] xl:text-[15px] leading-[1.35] transition-colors whitespace-nowrap py-1 border-b-2 ${
                    isActive
                      ? 'text-[#232522] font-semibold border-[#785B32]'
                      : 'text-[#232522]/80 font-medium border-transparent hover:text-[#785B32]'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            <div className="flex items-center gap-2.5 xl:gap-3 pl-3 xl:pl-4 border-l border-[#D6CCB9]">
              <Link
                to="/account"
                aria-label="Customer Account"
                className={`flex items-center gap-1.5 text-[14px] xl:text-[15px] font-medium transition-colors whitespace-nowrap ${
                  location.pathname === '/account'
                    ? 'text-[#232522] font-semibold'
                    : 'text-[#54524C] hover:text-[#232522]'
                }`}
              >
                <User className="w-4 h-4 text-[#785B32]" />
                <span>{customerUser ? 'Account' : 'Sign In'}</span>
              </Link>

              <Link
                to="/cart"
                aria-label={inventoryManagementEnabled ? 'Shopping Cart' : 'Quote Request'}
                title={inventoryManagementEnabled ? 'Shopping Cart' : 'Quote Request'}
                className={`relative p-2 rounded-md transition-colors ${
                  location.pathname === '/cart' || location.pathname === '/checkout'
                    ? 'bg-[#EAE4D9] text-[#232522]'
                    : 'text-[#232522] hover:bg-[#EAE4D9]'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#232522] text-[#F7F4ED] text-[10px] font-semibold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center tabular-nums">
                    {totalItems}
                  </span>
                )}
              </Link>

              <Link
                to="/book"
                className="bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] px-4 xl:px-5 py-2.5 rounded-md font-medium text-[14px] xl:text-[15px] leading-[1.35] transition-colors whitespace-nowrap"
              >
                Request Assessment
              </Link>
            </div>
          </div>

          {/* Mobile Controls */}
          <div className="lg:hidden flex items-center gap-1.5">
            <Link
              to="/cart"
              aria-label={inventoryManagementEnabled ? 'Shopping Cart' : 'Quote Request'}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-[#232522] rounded-md hover:bg-[#EAE4D9] transition-colors"
            >
              <ShoppingCart className="w-5 h-5" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 bg-[#232522] text-[#F7F4ED] text-[10px] font-semibold min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
              )}
            </Link>
            <button
              type="button"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#232522] rounded-md hover:bg-[#EAE4D9] transition-colors cursor-pointer"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle Menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#F7F4ED] border-t border-[#D6CCB9] shadow-md overflow-hidden"
          >
            <div className="px-4 py-5 space-y-1.5">
              {navLinks.map((link) => {
                const isActive =
                  location.pathname === link.path ||
                  (link.path === '/shop' && location.pathname.startsWith('/product'));

                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center min-h-[44px] py-2.5 px-3 rounded-md text-[15px] transition-colors ${
                      isActive
                        ? 'bg-[#EAE4D9] text-[#232522] font-semibold'
                        : 'text-[#232522] font-medium hover:bg-[#EAE4D9]/70'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
              <Link
                to="/services"
                onClick={() => setIsOpen(false)}
                className="flex items-center min-h-[44px] py-2.5 px-3 rounded-md text-[15px] font-medium text-[#232522] hover:bg-[#EAE4D9]/70 transition-colors"
              >
                Services
              </Link>
              <Link
                to="/case-studies"
                onClick={() => setIsOpen(false)}
                className="flex items-center min-h-[44px] py-2.5 px-3 rounded-md text-[15px] font-medium text-[#232522] hover:bg-[#EAE4D9]/70 transition-colors"
              >
                Case Studies &amp; Installations
              </Link>
              <Link
                to="/account"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 min-h-[44px] py-2.5 px-3 rounded-md text-[15px] font-medium text-[#232522] hover:bg-[#EAE4D9]/70 transition-colors"
              >
                <User className="w-4 h-4 text-[#785B32]" aria-hidden="true" />
                <span>{customerUser ? 'My Account & Quotes' : 'Sign In / Account'}</span>
              </Link>
              <Link
                to="/cart"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 min-h-[44px] py-2.5 px-3 rounded-md text-[15px] font-medium text-[#232522] hover:bg-[#EAE4D9]/70 transition-colors"
              >
                <ShoppingCart className="w-4 h-4 text-[#785B32]" aria-hidden="true" />
                <span>{inventoryManagementEnabled ? 'Cart' : 'Quote Request'} ({totalItems})</span>
              </Link>
              <div className="pt-3 mt-2 border-t border-[#D6CCB9]">
                <Link
                  to="/book"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center min-h-[48px] w-full text-center bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] py-3.5 rounded-md font-semibold text-[15px] transition-colors"
                >
                  Request Assessment
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export function Footer() {
  const { resolveSiteMedia } = useSiteMedia();
  const { isAdmin } = useAdminAuth();
  const { inventoryManagementEnabled } = useStoreSettings();
  const brandLogo = resolveSiteMedia('logo_sunburst');

  return (
    <footer className="es-footer-focus bg-[#F7F4ED] text-[#232522] pt-12 pb-24 sm:pb-16 border-t border-[#D6CCB9]">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 mb-10">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-block mb-4" aria-label="Essential Solar Jamaica Home">
              <img
                src={brandLogo}
                alt="Essential Solar Jamaica"
                width={84}
                height={58}
                loading="lazy"
                decoding="async"
                className="h-[58px] w-auto object-contain mix-blend-multiply"
                referrerPolicy="no-referrer"
              />
            </Link>
            <p className="text-[#4A4842] text-sm leading-[1.6] max-w-sm">
              Helping Jamaican homeowners and businesses reduce electricity bills, gain backup power, and achieve energy independence through reliable solar systems.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://www.instagram.com/essential.solar"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Essential Solar on Instagram"
                className="w-11 h-11 rounded-full border border-[#D6CCB9] bg-[#EAE4D9]/70 hover:bg-[#232522] hover:border-[#232522] hover:text-[#F7F4ED] text-[#232522] flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="https://www.youtube.com/channel/UC1JxMweQxmNquKt4k2o-Qew"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Essential Solar on YouTube"
                className="w-11 h-11 rounded-full border border-[#D6CCB9] bg-[#EAE4D9]/70 hover:bg-[#232522] hover:border-[#232522] hover:text-[#F7F4ED] text-[#232522] flex items-center justify-center transition-colors"
              >
                <Youtube className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-semibold text-[12px] uppercase tracking-[0.10em] mb-4 text-[#6B502B]">
              Solutions &amp; Shop
            </h2>
            <ul className="space-y-2.5 text-sm text-[#4A4842]">
              <li><Link to="/residential" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Residential Solar</Link></li>
              <li><Link to="/commercial" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Commercial Solar</Link></li>
              <li><Link to="/battery" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Battery Backup</Link></li>
              <li><Link to="/financing" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Financing Plans</Link></li>
              <li><Link to="/services" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Services &amp; Diagnostics</Link></li>
              <li><Link to="/shop" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Shop Solar Equipment</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-semibold text-[12px] uppercase tracking-[0.10em] mb-4 text-[#6B502B]">
              Company
            </h2>
            <ul className="space-y-2.5 text-sm text-[#4A4842]">
              <li><Link to="/about" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Our Mission</Link></li>
              <li><Link to="/case-studies" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Case Studies &amp; Installs</Link></li>
              <li><Link to="/solar" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Solar Packages</Link></li>
              <li><Link to="/faq" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Frequently Asked</Link></li>
              <li>
                <Link to="/account?track=1" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">
                  {inventoryManagementEnabled ? 'Track Your Order' : 'Track Your Quote'}
                </Link>
              </li>
              <li><Link to="/contact" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-semibold text-[12px] uppercase tracking-[0.10em] mb-4 text-[#6B502B]">
              Contact Kingston
            </h2>
            <ul className="space-y-2.5 text-sm text-[#4A4842]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#6B502B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>23 Hope Road, Kingston 6 &amp; Shop 12, Premier Plaza, Kingston 10</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#6B502B] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                  <a href="tel:+18768524907" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">
                    876-852-4907
                  </a>
                  <span aria-hidden="true" className="text-[#B7A486]">·</span>
                  <a href="tel:+18764083525" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">
                    876-408-3525
                  </a>
                  <span aria-hidden="true" className="text-[#B7A486]">·</span>
                  <a href="tel:+18764775413" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">
                    876-477-5413
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-[#6B502B] shrink-0" aria-hidden="true" />
                <a
                  href="https://wa.me/18768429109"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors"
                >
                  WhatsApp: 876-842-9109
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#6B502B] shrink-0" aria-hidden="true" />
                <a href="mailto:info@essentialsolar.jm" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">
                  info@essentialsolar.jm
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#D6CCB9] flex flex-col md:flex-row justify-between items-center gap-4 text-[13px] text-[#4A4842] md:pr-16">
          <p>© {new Date().getFullYear()} Essential Solar Systems Jamaica. All rights reserved. | Kingston, Jamaica</p>
          <div className="flex flex-wrap justify-center items-center gap-x-5 gap-y-2">
            <Link to="/warranty" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Warranty</Link>
            <Link to="/delivery" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Delivery</Link>
            <Link to="/returns" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Returns</Link>
            <Link to="/privacy" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors">Terms of Service</Link>
            <button
              type="button"
              onClick={openCookiePreferences}
              className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors cursor-pointer"
            >
              Cookie Settings
            </button>
            {isAdmin && (
              <Link to="/solaradmin" className="hover:text-[#232522] hover:underline underline-offset-3 transition-colors font-semibold text-[#6B502B]">Admin Portal</Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

export function Layout({
  children,
  transparentNav = false,
  editorial = true,
}: {
  children: React.ReactNode;
  transparentNav?: boolean;
  editorial?: boolean;
}) {
  return (
    <div
      className={`min-h-screen flex flex-col font-sans ${
        editorial ? 'brand-editorial bg-[#F7F4ED] text-[#232522]' : 'brand-editorial bg-[#F7F4ED] text-[#232522]'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#232522] focus:text-[#F7F4ED] focus:rounded-md focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      <Navbar transparent={transparentNav} />
      <main id="main-content" className="flex-grow">{children}</main>
      <Footer />

      {/* Floating Contact Expert CTA */}
      <Link
        to="/contact"
        aria-label="Chat with an Expert"
        className="fixed bottom-6 right-6 z-40 bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] p-3.5 min-w-[48px] min-h-[48px] rounded-full border border-[#B7A486]/40 shadow-lg hover:scale-105 transition-all flex items-center justify-center group"
      >
        <MessageSquare className="w-5 h-5 text-[#B7A486]" aria-hidden="true" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-2.5 transition-all duration-300 font-medium whitespace-nowrap text-xs">
          Chat with an Expert
        </span>
      </Link>
    </div>
  );
}
