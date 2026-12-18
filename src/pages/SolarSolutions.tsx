import { ArrowRight, Sun, CloudSun } from 'lucide-react';
import SolarQuoteForm from '../components/SolarQuoteForm';
import { useSiteMedia } from '../context/SiteMediaContext';
import SEO from '../components/SEO';
import { buildServiceSchema } from '../lib/seoSchemas';
import {
  InsuranceShieldIcon,
  ActivationPowerIcon,
  RoiTrendIcon,
  ConsultationBubbleIcon,
  SystemDesignIcon,
  ExpertHardHatIcon,
  MonitoringPulseIcon,
} from '../components/SolarIcons';

export default function SolarSolutions() {
  const { resolveSiteMedia } = useSiteMedia();
  return (
    <div className="min-h-screen bg-[#F7F4ED]">
      <SEO
        title="Custom Solar Packages & Quotes Jamaica"
        description="Get a custom residential or commercial solar quote in Jamaica. Tier-1 Deye inverters, LiFePO4 batteries, fast turnaround, and certified installation."
        canonicalPath="/solar"
        schema={buildServiceSchema(
          'Custom Solar Packages & Engineering Quotes',
          'End-to-end solar design, site assessment, and installation across Jamaica.',
          '/solar'
        )}
      />
      {/* Split Diagonal Hero */}
      <section className="relative bg-[#F7F4ED] overflow-hidden border-b border-[#D6CCB9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center min-h-[540px] lg:min-h-[600px]">
            <div className="lg:col-span-6 py-12 lg:py-20 lg:pr-12 relative z-10">
              <div className="inline-flex items-center gap-2.5 mb-4">
                <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[#785B32] text-[12px] font-medium uppercase tracking-[0.10em]">
                  Certified Solar Specialists in Jamaica
                </span>
              </div>
              <h1 className="font-semibold text-[40px] sm:text-[50px] lg:text-[56px] text-[#232522] tracking-[-0.025em] leading-[1.06] mb-6">
                Independence starts <br />
                with <span className="text-[#785B32]">the sun</span>
              </h1>
              <p className="text-base sm:text-lg text-[#54524C] mb-9 leading-relaxed max-w-xl">
                Tired of rising JPS costs? Essential Solar Jamaica provides end-to-end solar
                solutions—from site assessment to professional installation—helping you generate
                your own clean, reliable electricity.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#quote"
                  className="es-btn-primary px-7 py-3.5 rounded-md text-sm inline-flex items-center gap-2"
                >
                  <span>Get A Custom Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#process"
                  className="es-btn-secondary px-7 py-3.5 rounded-md text-sm inline-flex items-center gap-2"
                >
                  <span>Our 4-Step Process</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 mb-10 lg:mb-0">
              <div className="res-hero-photo h-[320px] sm:h-[420px] lg:h-full w-full overflow-hidden rounded-lg lg:rounded-none border border-[#D6CCB9] lg:border-0">
                <img
                  src={resolveSiteMedia('residential_closing')}
                  alt="Solar system installation in Jamaica"
                  className="w-full h-full object-cover"
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 md:py-24 bg-[#EAE4D9] border-b border-[#D6CCB9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#785B32]">
                Why Essential Solar
              </span>
            </div>
            <h2 className="font-semibold text-3xl md:text-[42px] text-[#232522] tracking-[-0.02em] leading-[1.12] mb-4">
              The Essential Solar advantage
            </h2>
            <p className="text-[#54524C] text-base md:text-lg leading-relaxed">
              We don&apos;t just sell equipment; we deliver long-term energy security backed by
              technical expertise and local support.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                Icon: InsuranceShieldIcon,
                title: 'Tier 1 Components',
                desc: 'We use proven equipment including Deye hybrid inverters, LiFePO4 battery storage, and commercial-grade solar panels.',
              },
              {
                Icon: ActivationPowerIcon,
                title: 'Fast Turnaround',
                desc: 'Our stocked inventory means no long waits for shipping. We can deploy typical residential systems in days, not months.',
              },
              {
                Icon: RoiTrendIcon,
                title: 'Maximize ROI',
                desc: 'Our engineers design systems to ensure the quickest payback period, often seeing full return within 3-5 years.',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="flex flex-col items-start p-8 bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg"
              >
                <div className="w-12 h-12 bg-[#EAE4D9] border border-[#D6CCB9] rounded-md flex items-center justify-center text-[#232522] mb-5">
                  <feature.Icon className="w-8 h-8" />
                </div>
                <h3 className="font-semibold text-xl text-[#232522] mb-3 tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-[#54524C] text-sm md:text-[15px] leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Process */}
      <section id="process" className="py-20 md:py-24 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#785B32]">
                Turnkey Delivery
              </span>
            </div>
            <h2 className="font-semibold text-3xl md:text-[42px] text-[#232522] tracking-[-0.02em] leading-[1.12] mb-3">
              Our 4-step process
            </h2>
            <p className="text-[#54524C] text-base md:text-lg">
              How we take you from high energy bills to energy independence.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Consultation',
                desc: 'We review your JPS bills and energy goals.',
                Icon: ConsultationBubbleIcon,
              },
              {
                step: '02',
                title: 'Design',
                desc: 'Our engineers design a custom system for your roof.',
                Icon: SystemDesignIcon,
              },
              {
                step: '03',
                title: 'Installation',
                desc: 'Certified technicians install your system with precision.',
                Icon: ExpertHardHatIcon,
              },
              {
                step: '04',
                title: 'Monitoring',
                desc: 'Full app access to track your production and savings.',
                Icon: MonitoringPulseIcon,
              },
            ].map((s, i) => (
              <div
                key={i}
                className="clip-step-slant p-7 bg-[#EAE4D9] border border-[#D6CCB9] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-bodoni font-semibold text-3xl text-[#785B32] tabular-nums">
                      {s.step}
                    </span>
                    <div className="text-[#232522]">
                      <s.Icon className="w-8 h-8" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-xl text-[#232522] mb-2 tracking-tight">
                    {s.title}
                  </h3>
                  <p className="text-[#54524C] text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote Form */}
      <section id="quote" className="surface-dark py-20 md:py-24 bg-[#232522] text-[#F7F4ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <p className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6] mb-3">
                Free System Sizing
              </p>
              <h2 className="font-semibold text-3xl md:text-5xl text-[#F7F4ED] tracking-[-0.025em] leading-[1.08] mb-5">
                Start your journey today
              </h2>
              <p className="text-[#F7F4ED]/80 text-base md:text-lg mb-8 leading-relaxed">
                Enter your details below and one of our energy specialists will reach out to
                schedule a free rooftop assessment.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 bg-[#303A42] rounded-lg border border-[#F7F4ED]/12">
                  <Sun className="text-[#B7A486] mb-3" size={22} />
                  <p className="font-semibold text-[#F7F4ED] uppercase text-xs tracking-[0.08em] mb-1">
                    Savings
                  </p>
                  <p className="text-[#F7F4ED]/75 text-sm">Save thousands annually</p>
                </div>
                <div className="p-5 bg-[#303A42] rounded-lg border border-[#F7F4ED]/12">
                  <CloudSun className="text-[#B7A486] mb-3" size={22} />
                  <p className="font-semibold text-[#F7F4ED] uppercase text-xs tracking-[0.08em] mb-1">
                    Environment
                  </p>
                  <p className="text-[#F7F4ED]/75 text-sm">Reduce your carbon footprint</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-7">
              <SolarQuoteForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
