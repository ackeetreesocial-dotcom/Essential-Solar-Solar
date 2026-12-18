import { motion } from 'motion/react';
import { ShieldCheck, Truck, RotateCcw, FileText, Lock, ArrowRight } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { STORE_CONTACT } from '../lib/storeConstants';
import SEO from '../components/SEO';

const CONTENT_MAP: Record<string, { title: string; description: string; shortLabel: string; icon: any; content: string[] }> = {
  '/warranty': {
    title: 'Warranty Information',
    description: 'Essential Solar Jamaica warranty coverage for Tier-1 solar panels (25 years), hybrid inverters (5 years), and LiFePO4 batteries (10 years).',
    shortLabel: 'Warranty',
    icon: ShieldCheck,
    content: [
      'Essential Solar Jamaica provides industry-leading warranties on all energy products.',
      'Solar Panels: 10-year manufacturing warranty, 25-year linear power output warranty.',
      'Inverters: 5-year standard warranty on Tier-1 hybrid inverter models.',
      'Batteries: 10-year warranty (or 6000 cycles) on Lithium LiFePO4 batteries.',
      'Accessories & Protection Hardware: 1 to 3 year limited warranty depending on the model.',
      'Professional installation by Essential Solar ensures your manufacturer warranties remain valid.',
    ],
  },
  '/delivery': {
    title: 'Delivery & Pickup',
    description: 'Islandwide solar equipment delivery timelines across all 14 Jamaican parishes and free pickup at our Kingston 6 headquarters.',
    shortLabel: 'Delivery',
    icon: Truck,
    content: [
      'We offer reliable islandwide delivery across Jamaica.',
      'Kingston & St. Andrew: Next-day delivery for in-stock items.',
      'St. Catherine & Central Parishes: 24-48 hour delivery window.',
      'Western & North Coast Parishes: 48-72 hour delivery service.',
      'Free pickup is available from our Kingston HQ at 23 Hope Road, Kingston 6 during business hours.',
      'Heavy items like solar panels and batteries require specialized transport which we coordinate.',
    ],
  },
  '/returns': {
    title: 'Returns & Exchanges',
    description: 'Returns, exchanges, and refund eligibility for solar panels, inverters, batteries, and accessories from Essential Solar Jamaica.',
    shortLabel: 'Returns',
    icon: RotateCcw,
    content: [
      'Your satisfaction is our priority. Products can be returned within 7 days of purchase.',
      'Items must be in original packaging, unused, and in resalable condition.',
      'Electronic components (inverters/batteries) that have been installed cannot be returned unless verified as defective by our technicians.',
      'Proof of purchase is required for all returns and warranty claims.',
      'Refunds are processed within 3-5 business days to the original payment method.',
    ],
  },
  '/privacy': {
    title: 'Privacy Policy',
    description: 'How Essential Solar Jamaica collects, protects, and handles customer contact information, quote requests, and cookie preferences.',
    shortLabel: 'Privacy',
    icon: Lock,
    content: [
      'Essential Solar Jamaica respects your privacy and protects your personal information.',
      'We collect data only to process orders and provide professional energy advice.',
      'Your banking information is never stored on our servers; payments are processed securely via encrypted gateways.',
      'We do not share your contact details with third-party marketers.',
      'You have the right to request access to or deletion of your personal data at any time.',
    ],
  },
  '/terms': {
    title: 'Terms of Service',
    description: 'Terms of service governing solar installation quotations, equipment purchases, and site assessments with Essential Solar Systems Jamaica.',
    shortLabel: 'Terms',
    icon: FileText,
    content: [
      'By using this website and our services, you agree to comply with these terms.',
      'Pricing for solar installations is subject to site assessments and final design approval.',
      'Essential Solar Systems Jamaica is not liable for energy savings fluctuations caused by external weather conditions.',
      'All intellectual property, including designs and logos, belongs to Essential Solar Systems Jamaica.',
      'Installation timelines are estimates and can be affected by weather or grid-utility approvals.',
    ],
  },
};

const POLICY_ROUTES = ['/warranty', '/delivery', '/returns', '/privacy', '/terms'];

export default function Support() {
  const { pathname } = useLocation();
  const activeRoute = CONTENT_MAP[pathname] ? pathname : '/terms';
  const pageData = CONTENT_MAP[activeRoute];
  const Icon = pageData.icon;

  return (
    <div className="bg-[#F7F4ED] min-h-screen">
      <SEO
        title={pageData.title}
        description={pageData.description}
        canonicalPath={activeRoute}
      />
      {/* Editorial Policy Header */}
      <section className="pt-10 pb-12 md:pt-12 md:pb-14 bg-[#EAE4D9] border-b border-[#D6CCB9]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <span className="h-[1.5px] w-6 bg-[#B7A486]" aria-hidden="true" />
            <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#785B32]">
              Information Center
            </span>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-[#232522] rounded-md flex items-center justify-center text-[#B7A486] shrink-0">
              <Icon size={28} strokeWidth={2} />
            </div>
            <h1 className="font-sans font-semibold text-3xl sm:text-4xl md:text-[44px] text-[#232522] tracking-[-0.02em] leading-[1.1]">
              {pageData.title}
            </h1>
          </div>

          {/* Policy Quick Navigation */}
          <nav aria-label="Policy documents" className="flex flex-wrap gap-2 pt-2">
            {POLICY_ROUTES.map((route) => {
              const item = CONTENT_MAP[route];
              const isActive = route === activeRoute;
              return (
                <Link
                  key={route}
                  to={route}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#232522] text-[#F7F4ED] border border-[#232522]'
                      : 'bg-[#F7F4ED] text-[#232522] border border-[#D6CCB9] hover:border-[#232522]'
                  }`}
                >
                  {item.shortLabel}
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Structured Policy Clauses */}
      <section className="py-14 md:py-20 bg-[#F7F4ED]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <motion.div
            key={activeRoute}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#F7F4ED] rounded-lg p-7 sm:p-10 md:p-12 border border-[#D6CCB9]"
          >
            <div className="divide-y divide-[#D6CCB9]">
              {pageData.content.map((paragraph, idx) => (
                <div key={idx} className="flex items-start gap-5 py-5 first:pt-0 last:pb-0">
                  <span className="font-bodoni font-semibold tabular-nums text-base text-[#785B32] bg-[#EAE4D9] border border-[#D6CCB9] w-9 h-9 rounded-md flex items-center justify-center shrink-0">
                    0{idx + 1}
                  </span>
                  <p className="text-[#54524C] text-base leading-relaxed pt-1">{paragraph}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-[#D6CCB9] flex flex-col md:flex-row justify-between items-center gap-6 bg-[#EAE4D9] -mx-7 sm:-mx-10 md:-mx-12 -mb-7 sm:-mb-10 md:-mb-12 px-7 sm:px-10 md:px-12 py-7 rounded-b-lg">
              <div className="text-center md:text-left">
                <p className="font-sans font-semibold text-[#232522] mb-1">
                  Have more specific questions?
                </p>
                <p className="text-[#54524C] text-sm">
                  Our Kingston support team is available Monday through Friday, 8am–5pm.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/contact" className="es-btn-secondary px-5 py-3 rounded-md text-sm">
                  Contact Us
                </Link>
                <a
                  href={`tel:+1${STORE_CONTACT.primaryPhoneDisplay.replace(/\D/g, '')}`}
                  className="es-btn-primary px-5 py-3 rounded-md text-sm inline-flex items-center gap-2"
                >
                  <span>Call Now</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
