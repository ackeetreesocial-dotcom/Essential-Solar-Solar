import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calculator, Zap, DollarSign, TrendingUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SolarCalculatorProps {
  variant?: 'default' | 'embedded';
}

export function SolarCalculator({ variant = 'default' }: SolarCalculatorProps) {
  const [bill, setBill] = useState(50000);
  const [propertyType, setPropertyType] = useState<'residential' | 'commercial'>('residential');
  const [savings, setSavings] = useState({ monthly: 0, annual: 0, payback: 0 });

  useEffect(() => {
    const rate = propertyType === 'residential' ? 0.85 : 0.75;
    const monthly = bill * rate;
    const annual = monthly * 12;
    const systemCost = bill * 40;
    const payback = Math.round(((systemCost / (bill * rate)) / 12) * 10) / 10;

    setSavings({
      monthly: Math.round(monthly),
      annual: Math.round(annual),
      payback: Math.max(payback, 4.5),
    });
  }, [bill, propertyType]);

  const handleBillInput = (val: string) => {
    const numeric = parseInt(val.replace(/[^0-9]/g, ''), 10);
    if (Number.isNaN(numeric)) {
      setBill(10000);
      return;
    }
    setBill(Math.min(500000, Math.max(10000, numeric)));
  };

  if (variant === 'embedded') {
    return (
      <div className="surface-dark bg-[#303A42] text-[#F7F4ED] h-full px-6 py-9 sm:px-8 lg:px-10 lg:py-10 flex flex-col justify-center">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-7 items-center">
          {/* Left column: Header + Inputs + Slider + CTA */}
          <div className="xl:col-span-7 space-y-4">
            <div>
              <div className="inline-flex items-center gap-2.5 mb-2">
                <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#D4C3A6]">
                  Calculate Your Savings
                </span>
              </div>
              <h3 className="text-2xl sm:text-[1.75rem] font-semibold leading-tight text-[#F7F4ED] tracking-tight">
                Estimate your energy savings
              </h3>
              <p className="text-[#F7F4ED]/80 text-sm leading-relaxed mt-1.5 max-w-md">
                See how much you could save on your JPS bill with a solar system for your home or business.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  htmlFor="jps-bill-slider"
                  className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#F7F4ED]/85"
                >
                  Monthly JPS Bill (JMD)
                </label>
                <div className="flex items-center bg-[#242C33] border border-[#B7A486]/60 rounded px-3 py-1">
                  <span className="text-[#D4C3A6] text-sm font-medium mr-1">$</span>
                  <input
                    id="jps-bill-input"
                    aria-label="Monthly JPS Bill in JMD"
                    type="text"
                    inputMode="numeric"
                    value={bill.toLocaleString()}
                    onChange={(e) => handleBillInput(e.target.value)}
                    className="w-24 bg-transparent text-right text-[#F7F4ED] font-bodoni font-semibold text-lg tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              <input
                id="jps-bill-slider"
                type="range"
                min="10000"
                max="500000"
                step="5000"
                value={bill}
                onChange={(e) => setBill(parseInt(e.target.value, 10))}
                className="w-full h-2 bg-[#F7F4ED]/20 rounded-lg appearance-none cursor-pointer accent-[#B7A486]"
              />
              <div className="flex justify-between text-[12px] text-[#F7F4ED]/70 tabular-nums">
                <span>J$10,000</span>
                <span>J$500,000</span>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPropertyType('residential')}
                  className={`flex-1 py-2.5 px-3 rounded text-[13px] font-semibold transition-colors cursor-pointer ${
                    propertyType === 'residential'
                      ? 'bg-[#F7F4ED] text-[#232522]'
                      : 'bg-white/10 text-[#F7F4ED] border border-[#F7F4ED]/20 hover:bg-white/15'
                  }`}
                >
                  Residential
                </button>
                <button
                  type="button"
                  onClick={() => setPropertyType('commercial')}
                  className={`flex-1 py-2.5 px-3 rounded text-[13px] font-semibold transition-colors cursor-pointer ${
                    propertyType === 'commercial'
                      ? 'bg-[#F7F4ED] text-[#232522]'
                      : 'bg-white/10 text-[#F7F4ED] border border-[#F7F4ED]/20 hover:bg-white/15'
                  }`}
                >
                  Commercial
                </button>
              </div>
            </div>

            <div className="pt-1">
              <Link
                to="/book"
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[15px] transition-colors"
              >
                <span>Request full assessment</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right column: Compact Results Stack */}
          <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-3">
            <motion.div
              key={`monthly-${savings.monthly}`}
              initial={{ opacity: 0.75 }}
              animate={{ opacity: 1 }}
              className="bg-[#242C33] border border-[#B7A486]/30 rounded-md px-4 py-3"
            >
              <div className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6] mb-1">
                Est. Monthly Savings
              </div>
              <div className="text-xl sm:text-2xl font-bodoni font-semibold text-[#F7F4ED] tabular-nums">
                JMD ${savings.monthly.toLocaleString()}
              </div>
            </motion.div>

            <motion.div
              key={`annual-${savings.annual}`}
              initial={{ opacity: 0.75 }}
              animate={{ opacity: 1 }}
              className="bg-[#242C33] border border-[#B7A486]/30 rounded-md px-4 py-3"
            >
              <div className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6] mb-1">
                Est. Annual Savings
              </div>
              <div className="text-xl sm:text-2xl font-bodoni font-semibold text-[#F7F4ED] tabular-nums">
                JMD ${savings.annual.toLocaleString()}
              </div>
            </motion.div>

            <motion.div
              key={`payback-${savings.payback}`}
              initial={{ opacity: 0.75 }}
              animate={{ opacity: 1 }}
              className="bg-[#242C33] border border-[#B7A486]/30 rounded-md px-4 py-3"
            >
              <div className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6] mb-1">
                Est. Payback Period
              </div>
              <div className="text-xl sm:text-2xl font-bodoni font-semibold text-[#F7F4ED] tabular-nums">
                {savings.payback} Years
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="surface-dark bg-[#303A42] rounded-xl p-8 md:p-12 text-[#F7F4ED] border border-[#B7A486]/30 shadow-sm relative overflow-hidden">
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.10em] uppercase text-[#D4C3A6] mb-4">
            <Calculator className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
            <span>Solar Savings Estimator</span>
          </div>
          <h3 className="text-3xl md:text-4xl font-semibold mb-4 leading-tight text-[#F7F4ED] tracking-tight">
            Estimate your energy savings
          </h3>
          <p className="text-[#F7F4ED]/80 mb-8 max-w-md text-base leading-relaxed">
            See how much you could save by switching to Essential Solar. Our systems are engineered for maximum yield in the Jamaican sun.
          </p>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-baseline mb-3">
                <label htmlFor="jps-bill-slider-default" className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#F7F4ED]/85">
                  Monthly JPS Bill (JMD)
                </label>
                <span className="text-2xl font-bodoni font-semibold text-[#F7F4ED] tabular-nums">
                  ${bill.toLocaleString()}
                </span>
              </div>
              <input
                id="jps-bill-slider-default"
                type="range"
                min="10000"
                max="500000"
                step="5000"
                value={bill}
                onChange={(e) => setBill(parseInt(e.target.value, 10))}
                className="w-full h-2 bg-[#F7F4ED]/20 rounded-lg appearance-none cursor-pointer accent-[#B7A486]"
              />
              <div className="flex justify-between text-[12px] text-[#F7F4ED]/65 mt-1.5 tabular-nums">
                <span>J$10,000</span>
                <span>J$500,000</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setPropertyType('residential')}
                className={`flex-1 py-3 px-5 rounded-md font-semibold text-sm transition-colors cursor-pointer ${
                  propertyType === 'residential'
                    ? 'bg-[#F7F4ED] text-[#232522]'
                    : 'bg-white/10 text-[#F7F4ED] border border-[#F7F4ED]/20 hover:bg-white/15'
                }`}
              >
                Residential
              </button>
              <button
                type="button"
                onClick={() => setPropertyType('commercial')}
                className={`flex-1 py-3 px-5 rounded-md font-semibold text-sm transition-colors cursor-pointer ${
                  propertyType === 'commercial'
                    ? 'bg-[#F7F4ED] text-[#232522]'
                    : 'bg-white/10 text-[#F7F4ED] border border-[#F7F4ED]/20 hover:bg-white/15'
                }`}
              >
                Commercial
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <motion.div
            key={`monthly-def-${savings.monthly}`}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="bg-[#242C33] border border-[#B7A486]/30 p-6 rounded-lg"
          >
            <div className="flex items-center gap-2 text-[#D4C3A6] mb-2.5">
              <Zap className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
              <span className="text-[11px] font-medium uppercase tracking-[0.10em]">Est. Monthly Savings</span>
            </div>
            <div className="text-2xl md:text-3xl font-bodoni font-semibold text-[#F7F4ED] tabular-nums">
              JMD ${savings.monthly.toLocaleString()}
            </div>
          </motion.div>

          <motion.div
            key={`annual-def-${savings.annual}`}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="bg-[#242C33] border border-[#B7A486]/30 p-6 rounded-lg"
          >
            <div className="flex items-center gap-2 text-[#D4C3A6] mb-2.5">
              <DollarSign className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
              <span className="text-[11px] font-medium uppercase tracking-[0.10em]">Est. Annual Savings</span>
            </div>
            <div className="text-2xl md:text-3xl font-bodoni font-semibold text-[#F7F4ED] tabular-nums">
              JMD ${savings.annual.toLocaleString()}
            </div>
          </motion.div>

          <motion.div
            key={`payback-def-${savings.payback}`}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="bg-[#242C33] border border-[#B7A486]/30 p-6 rounded-lg sm:col-span-2"
          >
            <div className="flex items-center gap-2 text-[#D4C3A6] mb-2">
              <TrendingUp className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
              <span className="text-[11px] font-medium uppercase tracking-[0.10em]">System Payback Period</span>
            </div>
            <div className="text-3xl font-bodoni font-semibold text-[#F7F4ED] tabular-nums">{savings.payback} Years</div>
            <p className="text-[12px] text-[#F7F4ED]/65 mt-1.5 uppercase tracking-[0.10em] font-medium">
              Estimated ROI based on Jamaica energy rates
            </p>
          </motion.div>

          <Link
            to="/book"
            className="sm:col-span-2 mt-2 bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold py-4 rounded-md transition-colors text-center block text-[15px]"
          >
            Request full assessment
          </Link>
        </div>
      </div>
    </div>
  );
}
