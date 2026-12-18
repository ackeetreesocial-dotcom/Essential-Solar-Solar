import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  CONSENT_OPEN_EVENT,
  getCookieConsent,
  saveCookieConsent,
} from '../lib/consent';

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState({
    essential: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const existing = getCookieConsent();
    if (existing) {
      setPreferences({
        essential: true,
        analytics: existing.analytics,
        marketing: existing.marketing,
      });
    } else {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const handleOpenPreferences = () => {
      const existing = getCookieConsent();
      if (existing) {
        setPreferences({
          essential: true,
          analytics: existing.analytics,
          marketing: existing.marketing,
        });
      }
      setShowPreferences(true);
      setIsVisible(true);
    };

    window.addEventListener(CONSENT_OPEN_EVENT, handleOpenPreferences);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, handleOpenPreferences);
  }, []);

  const handleAcceptAll = () => {
    saveCookieConsent({ analytics: true, marketing: true });
    setPreferences({ essential: true, analytics: true, marketing: true });
    setShowPreferences(false);
    setIsVisible(false);
  };

  const handleDeclineAll = () => {
    saveCookieConsent({ analytics: false, marketing: false });
    setPreferences({ essential: true, analytics: false, marketing: false });
    setShowPreferences(false);
    setIsVisible(false);
  };

  const handleSavePreferences = () => {
    saveCookieConsent({
      analytics: preferences.analytics,
      marketing: preferences.marketing,
    });
    setShowPreferences(false);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-label="Cookie and privacy preferences"
        className="fixed bottom-0 left-0 right-0 z-[1000] p-4 md:p-6 bg-transparent pointer-events-none"
      >
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', damping: 24, stiffness: 160 }}
          className="max-w-4xl mx-auto bg-[#232522] text-[#F7F4ED] border border-[#B7A486]/35 rounded-xl p-5 md:p-7 shadow-xl pointer-events-auto flex flex-col md:flex-row gap-5 md:gap-6 justify-between items-start md:items-center"
        >
          <div className="space-y-2.5 flex-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-white/10 border border-[#B7A486]/30 flex items-center justify-center text-[#B7A486] shrink-0">
                <ShieldCheck size={16} aria-hidden="true" />
              </div>
              <span className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6]">
                Cookie &amp; Privacy Notice
              </span>
            </div>

            <h2 className="text-base font-semibold text-[#F7F4ED] tracking-tight">
              Protecting your privacy in Jamaica
            </h2>

            <p className="text-xs text-[#F7F4ED]/85 leading-relaxed max-w-2xl">
              We use essential storage for your quote basket and account sessions, and only enable optional analytics or marketing hooks if you allow them. Read our{' '}
              <Link to="/privacy" className="text-[#D4C3A6] underline hover:text-[#F7F4ED] font-medium">
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link to="/terms" className="text-[#D4C3A6] underline hover:text-[#F7F4ED] font-medium">
                Terms of Service
              </Link>
              .
            </p>

            {showPreferences && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="pt-4 border-t border-[#B7A486]/25 mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <div className="bg-white/5 border border-[#B7A486]/25 p-3 rounded-lg flex flex-col justify-between">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-[#F7F4ED]">Essential</span>
                    <span className="text-[10px] font-semibold text-[#D4C3A6] uppercase tracking-[0.08em]">Active</span>
                  </div>
                  <p className="text-[11px] text-[#F7F4ED]/80">Required for quote requests, basket storage, and sign-in.</p>
                </div>

                <button
                  type="button"
                  aria-pressed={preferences.analytics}
                  onClick={() => setPreferences((p) => ({ ...p, analytics: !p.analytics }))}
                  className="bg-white/5 border border-[#B7A486]/25 hover:bg-white/10 p-3 min-h-[44px] rounded-lg flex flex-col justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex justify-between items-center w-full mb-1">
                    <span className="text-xs font-semibold text-[#F7F4ED]">Analytics</span>
                    <span className={`text-[10px] font-semibold uppercase tracking-[0.08em] ${preferences.analytics ? 'text-[#7DD3A8]' : 'text-[#F7F4ED]/70'}`}>
                      {preferences.analytics ? 'On' : 'Off'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#F7F4ED]/80">Enables page-view and performance analytics hooks.</p>
                </button>

                <button
                  type="button"
                  aria-pressed={preferences.marketing}
                  onClick={() => setPreferences((p) => ({ ...p, marketing: !p.marketing }))}
                  className="bg-white/5 border border-[#B7A486]/25 hover:bg-white/10 p-3 min-h-[44px] rounded-lg flex flex-col justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex justify-between items-center w-full mb-1">
                    <span className="text-xs font-semibold text-[#F7F4ED]">Marketing</span>
                    <span className={`text-[10px] font-semibold uppercase tracking-[0.08em] ${preferences.marketing ? 'text-[#7DD3A8]' : 'text-[#F7F4ED]/70'}`}>
                      {preferences.marketing ? 'On' : 'Off'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#F7F4ED]/80">Permits personalized solar campaign measurement hooks.</p>
                </button>
              </motion.div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-2 shrink-0 w-full md:w-auto justify-end">
            {!showPreferences ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowPreferences(true)}
                  className="px-4 py-2.5 min-h-[44px] text-xs bg-white/10 hover:bg-white/15 text-[#F7F4ED] font-medium rounded-md transition-colors cursor-pointer"
                >
                  Configure
                </button>
                <button
                  type="button"
                  onClick={handleDeclineAll}
                  className="px-4 py-2.5 min-h-[44px] text-xs border border-[#B7A486]/45 hover:bg-white/10 text-[#F7F4ED] font-medium rounded-md transition-colors cursor-pointer"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="px-5 py-2.5 min-h-[44px] text-xs bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                  Accept All
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setShowPreferences(false)}
                  className="px-4 py-2.5 min-h-[44px] text-xs border border-[#B7A486]/45 hover:bg-white/10 text-[#F7F4ED] font-medium rounded-md transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="px-5 py-2.5 min-h-[44px] text-xs bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Save Choices
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
