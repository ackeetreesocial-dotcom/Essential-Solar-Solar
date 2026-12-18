import { Layout } from '../components/Layout';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { STORE_CONTACT } from '../lib/storeConstants';
import SEO from '../components/SEO';
import { buildFaqSchema } from '../lib/seoSchemas';

const faqItems = [
  {
    q: 'How much does a typical solar system cost in Jamaica?',
    a: 'Costs vary depending on your energy usage, but residential systems typically start around $850k JMD. However, because of the high JPS rates, most systems pay for themselves within 3 to 5 years.',
  },
  {
    q: 'Do I still get a bill from JPS?',
    a: 'Yes, you will still have a JPS connection for nighttime or excess usage unless you choose an 100% off-grid system. However, your bill will be significantly reduced, often down to just the minimum connection fee.',
  },
  {
    q: 'What happens during a power outage?',
    a: 'If you have a battery backup system, your power will stay on seamlessly. Without batteries, standard grid-tied solar systems must shut down during outages for safety reasons (to prevent back-feeding the grid while technicians are working).',
  },
  {
    q: 'How long is the warranty on the panels?',
    a: 'We only install Tier-1 panels which carry a 25-year performance warranty. Our inverters typically have 5-10 year warranties, and we provide a 2-year workmanship warranty on the installation itself.',
  },
  {
    q: 'Can I sell my excess power back to JPS?',
    a: "Yes! Through JPS's Net Billing program, you can sell excess solar energy back to the grid for credit on your bill. We handle all the application paperwork for you as part of our service.",
  },
  {
    q: "Does solar work when it's cloudy or raining?",
    a: "Solar panels still produce energy in overcast conditions, though at a reduced rate. Given Jamaica's high levels of solar irradiance, your system will still provide meaningful energy throughout the year.",
  },
  {
    q: 'Is my roof suitable for solar?',
    a: 'Most roofs in Jamaica are suitable. We perform a detailed structural and shading analysis during our free site assessment to ensure your roof can safely hold the panels and get maximum sun exposure.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Layout>
      <SEO
        title="Solar Energy FAQs Jamaica"
        description="Answers to common questions about solar system costs in Jamaica, JPS Net Billing, power outages, battery backup, roof suitability, and panel warranties."
        canonicalPath="/faq"
        schema={buildFaqSchema(faqItems.map((item) => ({ question: item.q, answer: item.a })))}
      />
      {/* Editorial Header & Accordion */}
      <section className="pt-28 pb-20 md:pt-32 md:pb-24 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className="h-[1.5px] w-6 bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#785B32]">
                Knowledge Hub
              </span>
            </div>
            <h1 className="font-sans font-semibold text-4xl sm:text-5xl text-[#232522] tracking-[-0.02em] leading-[1.08] mb-4">
              Common questions
            </h1>
            <p className="text-base sm:text-lg text-[#54524C] max-w-2xl mx-auto leading-relaxed">
              Everything you need to know about switching to solar energy in Jamaica.
            </p>
          </div>

          <div className="divide-y divide-[#D6CCB9] bg-[#F7F4ED] rounded-lg border border-[#D6CCB9] overflow-hidden">
            {faqItems.map((item, i) => {
              const isOpen = openIndex === i;
              return (
                <div key={i}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                    className="w-full p-6 md:p-7 text-left flex justify-between items-center gap-4 bg-[#F7F4ED] hover:bg-[#EAE4D9]/70 transition-colors cursor-pointer"
                  >
                    <span className="font-sans font-semibold text-base md:text-lg text-[#232522]">
                      {item.q}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? 'bg-[#232522] text-[#B7A486]'
                          : 'bg-[#EAE4D9] border border-[#D6CCB9] text-[#232522]'
                      }`}
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-[#EAE4D9]/60 border-t border-[#D6CCB9]"
                      >
                        <div className="p-6 md:p-7 text-[#54524C] leading-relaxed text-sm md:text-base">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[#4A4842]">
            <span>Explore related guides:</span>
            <Link to="/residential" className="text-[#6B502B] font-medium hover:underline">
              Residential Solar Packages
            </Link>
            <Link to="/battery" className="text-[#6B502B] font-medium hover:underline">
              Battery Backup Systems
            </Link>
            <Link to="/financing" className="text-[#6B502B] font-medium hover:underline">
              Solar Financing in Jamaica
            </Link>
            <Link to="/shop" className="text-[#6B502B] font-medium hover:underline">
              Shop Solar Equipment
            </Link>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="surface-dark py-20 bg-[#232522] text-[#F7F4ED] text-center px-4">
        <div className="max-w-2xl mx-auto">
          <p className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6] mb-3">
            Direct Engineering Support
          </p>
          <h2 className="font-sans font-semibold text-3xl sm:text-4xl text-[#F7F4ED] tracking-[-0.02em] mb-4">
            Still have questions?
          </h2>
          <p className="text-[#F7F4ED]/80 mb-8 text-base leading-relaxed">
            Our specialists are happy to chat and walk you through every step of the process.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/contact"
              className="px-7 py-3.5 rounded-md text-sm font-medium bg-[#F7F4ED] text-[#232522] hover:bg-[#EAE4D9] transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Chat with an Expert</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={STORE_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="es-btn-outline-light px-7 py-3.5 rounded-md text-sm inline-flex items-center justify-center"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </Layout>
  );
}
