import React from 'react';
import { motion } from 'motion/react';
import { Sun, ArrowLeft, HelpCircle, PhoneCall, Wrench, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

export default function NotFound() {
  return (
    <div className="surface-dark bg-[#232522] text-[#F7F4ED] min-h-[80vh] pt-32 pb-24 flex items-center justify-center relative overflow-hidden">
      <SEO
        title="Page Not Found"
        description="The page you requested could not be found on Essential Solar Jamaica. Browse our solar equipment, services, or contact our Kingston office."
        noindex
      />
      <div className="max-w-xl w-full mx-auto px-6 text-center relative z-10 space-y-7">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex"
        >
          <div className="w-20 h-20 rounded-lg bg-[#303A42] border border-[#F7F4ED]/15 flex items-center justify-center text-[#B7A486]">
            <Sun size={40} aria-hidden="true" />
          </div>
        </motion.div>

        <div className="space-y-3">
          <p className="text-[12px] font-medium tracking-[0.12em] text-[#D4C3A6] uppercase">
            Error <span className="font-bodoni font-semibold tabular-nums">404</span>
          </p>
          <h1 className="font-sans font-semibold text-4xl md:text-5xl tracking-[-0.02em] text-[#F7F4ED] leading-tight">
            Off-grid location
          </h1>
          <p className="text-[#F7F4ED]/85 text-sm md:text-base leading-relaxed max-w-md mx-auto">
            The page you are looking for does not exist on our map. Let&apos;s redirect your
            connection and get you back on track.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto pt-2">
          <Link
            to="/"
            className="es-btn-outline-light flex items-center justify-center gap-2 px-5 min-h-[44px] py-3 text-sm rounded-md"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            to="/shop"
            className="bg-[#F7F4ED] text-[#232522] hover:bg-[#EAE4D9] font-medium transition-colors flex items-center justify-center gap-2 px-5 min-h-[44px] py-3 text-sm rounded-md"
          >
            Browse Products
          </Link>
        </div>

        <div className="pt-8 border-t border-[#F7F4ED]/15 flex flex-wrap justify-center items-center gap-x-5 gap-y-2 text-xs text-[#F7F4ED]/85 font-medium">
          <Link
            to="/solar"
            className="hover:text-[#D4C3A6] transition-colors inline-flex items-center gap-1.5 min-h-[44px] px-1"
          >
            <Zap size={14} aria-hidden="true" />
            Solar Packages
          </Link>
          <Link
            to="/services"
            className="hover:text-[#D4C3A6] transition-colors inline-flex items-center gap-1.5 min-h-[44px] px-1"
          >
            <Wrench size={14} aria-hidden="true" />
            Our Services
          </Link>
          <Link
            to="/faq"
            className="hover:text-[#D4C3A6] transition-colors inline-flex items-center gap-1.5 min-h-[44px] px-1"
          >
            <HelpCircle size={14} aria-hidden="true" />
            Search FAQs
          </Link>
          <Link
            to="/contact"
            className="hover:text-[#D4C3A6] transition-colors inline-flex items-center gap-1.5 min-h-[44px] px-1"
          >
            <PhoneCall size={14} aria-hidden="true" />
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
