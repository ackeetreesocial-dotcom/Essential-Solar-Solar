import { Layout } from '../components/Layout';
import SEO from '../components/SEO';
import { buildServiceSchema } from '../lib/seoSchemas';
import {
  Check,
  X,
  ArrowRight,
  ChevronRight,
  LayoutGrid,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { YouTubeEmbed } from '../components/YouTubeEmbed';
import {
  SwitchoverBoltIcon,
  QuietSpeakerIcon,
  SmartMonitorLaptopIcon,
  FuelGeneratorIcon,
  BatteryVerticalBoltIcon,
  GelBatteryIcon,
  LithiumBatteryIcon,
} from '../components/SolarIcons';
import { useSiteMedia } from '../context/SiteMediaContext';

const BATTERY_HERO_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FProfessional%20backup%20power%20installation.png?alt=media&token=e877ba79-4e23-44ea-8e5f-75780ee61435';

const SMART_MONITORING_PHONE_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FBlack%20iPhone%2017%20solar%20dashboard.png?alt=media&token=627df3ec-c79f-4fae-9760-3ead3d14a29e';

const BENEFITS = [
  {
    Icon: SwitchoverBoltIcon,
    title: 'Fast Switchover',
    text: 'Sub-20ms automatic transition faster than you can blink — computers and Wi-Fi stay online.',
  },
  {
    Icon: QuietSpeakerIcon,
    title: 'Quiet Operation',
    text: 'Zero fuel and silent indoor-safe LiFePO4 storage recharged daily from the sun with zero fumes.',
  },
  {
    Icon: SmartMonitorLaptopIcon,
    title: 'Smart Monitoring',
    text: 'Track battery reserve, live consumption, and critical circuits right from your phone.',
  },
];

const GENERATOR_CONS = [
  'Noisy and disruptive to neighbors',
  'Requires constant fuel refills & storage',
  'Delayed start—brief power cut occurs',
  'High maintenance costs & oil changes',
  'Emits CO2 and toxic fumes',
];

const BATTERY_PROS = [
  'Completely silent operation',
  'Maintenance-free design',
  'Automatic, sub-20ms seamless transition',
  'Zero emissions—clean, indoor-safe',
  'Charges for free from the sun daily',
];

export default function BatteryPage() {
  const { resolveSiteMedia } = useSiteMedia();
  const batteryClosingImg = resolveSiteMedia('battery_closing');
  return (
    <Layout>
      <SEO
        title="Battery Backup Systems Jamaica"
        description="Stay powered during outages with silent, automatic LiFePO4 battery backup systems from Essential Solar Jamaica. Sub-20ms switchover and smart monitoring."
        canonicalPath="/battery"
        schema={buildServiceSchema(
          'LiFePO4 Battery Backup Systems Jamaica',
          'Silent, automatic sub-20ms switchover lithium battery backup systems for homes and businesses in Jamaica.',
          '/battery'
        )}
      />

      {/* 1. Feathered Split Hero (Matching Home, Residential & Commercial Hero Design) */}
      <section className="relative bg-[#F7F4ED] pt-[84px] sm:pt-[96px] md:pt-[104px] border-b border-[#D6CCB9] overflow-hidden">
        <div className="relative lg:min-h-[540px] xl:min-h-[600px] flex flex-col lg:flex-row lg:items-center">
          {/* Desktop Right Hero Photo with Soft Left Feather */}
          <div
            className="hidden lg:block absolute inset-y-0 right-0 lg:w-[70%] xl:w-[73%] pointer-events-none select-none"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, transparent 14%, rgba(0,0,0,0.45) 32%, rgba(0,0,0,1) 52%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, transparent 14%, rgba(0,0,0,0.45) 32%, rgba(0,0,0,1) 52%)',
            }}
          >
            <img
              src={BATTERY_HERO_IMAGE}
              alt="Professional battery backup and hybrid inverter installation by Essential Solar Jamaica"
              className="w-full h-full object-cover object-center block"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-7 lg:py-16">
            <div className="max-w-xl lg:max-w-[44%]">
              <div className="w-10 h-[1.5px] bg-[#B7A486] mb-4" aria-hidden="true" />
              <h1 className="text-[40px] sm:text-5xl xl:text-[60px] font-semibold text-[#232522] leading-[1.06] tracking-tight">
                Stay powered.
                <br />
                <span className="text-[#785B32]">Stay calm.</span>
              </h1>
              <p className="text-[17px] sm:text-[18px] text-[#54524C] mt-4 mb-7 leading-[1.55] max-w-[54ch]">
                When the grid fails, your life doesn&apos;t have to. Our intelligent battery systems provide seamless, automatic backup power for your home or business.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-[15px] leading-[1.35] transition-colors whitespace-nowrap shadow-xs"
                >
                  <span>Request a Free Assessment</span>
                  <ChevronRight className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
                </Link>
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-[#B7A486] bg-[#EAE4D9] hover:bg-[#DFD7C8] text-[#232522] font-medium text-[15px] leading-[1.35] transition-colors whitespace-nowrap shadow-xs group"
                >
                  <LayoutGrid className="w-4 h-4 text-[#785B32]" aria-hidden="true" />
                  <span>Explore Packages</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Mobile & Tablet Feathered Stacked Photo */}
          <div
            className="lg:hidden w-full aspect-video relative"
            style={{
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.8) 10%, rgba(0,0,0,1) 20%)',
              maskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.8) 10%, rgba(0,0,0,1) 20%)',
            }}
          >
            <img
              src={BATTERY_HERO_IMAGE}
              alt="Professional battery backup and hybrid inverter installation by Essential Solar Jamaica"
              className="w-full h-full object-cover object-center block"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* 2. Horizontal Benefits Row (Intro + 3 Icon-Led Columns) */}
      <section className="py-12 lg:py-14 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
            {/* Left Intro */}
            <div className="lg:col-span-3 lg:pr-8 lg:border-r lg:border-[#D6CCB9]">
              <div className="w-9 h-[1.5px] bg-[#B7A486] mb-3" aria-hidden="true" />
              <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#232522] leading-[1.15] tracking-tight mb-2.5">
                Backup power with real peace of mind
              </h2>
              <p className="text-[14.5px] text-[#54524C] leading-[1.6]">
                Keep essential systems running during outages with a clean, reliable battery backup solution.
              </p>
            </div>

            {/* 3 Icon-Led Benefits */}
            <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#D6CCB9]">
              {BENEFITS.map(({ Icon, title, text }) => (
                <div key={title} className="flex items-start gap-4 py-5 sm:py-2 sm:px-6 lg:px-7">
                  <Icon className="w-11 h-11 text-[#232522] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-[17px] text-[#232522] mb-1 leading-tight tracking-tight">
                      {title}
                    </h3>
                    <p className="text-[13.5px] text-[#54524C] leading-[1.55]">
                      {text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Side-by-Side Comparison: Generator vs. Battery Backup */}
      <section className="py-14 lg:py-16 bg-[#EAE4D9] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                Generator vs. Battery Backup
              </span>
            </div>
            <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.12] tracking-tight">
              Generator vs. battery backup
            </h2>
            <p className="text-[16px] text-[#54524C] mt-2 leading-[1.6]">
              Compare the old way of backup power with the clean, modern Essential Solar approach.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-4 items-stretch">
            {/* Left Light Panel: Traditional Generators */}
            <div className="es-m4-panel-slant-2col rounded-lg lg:rounded-none bg-[#F7F4ED] border border-[#D6CCB9] lg:border-0 px-7 py-8 sm:px-10 lg:px-12 xl:px-14 lg:py-10 flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center gap-6 flex-1">
                <FuelGeneratorIcon className="w-48 h-48 text-[#232522] shrink-0 mx-auto sm:mx-0" />
                <div className="flex-1 flex flex-col justify-between h-full">
                  <div>
                    <h3 className="font-semibold text-2xl sm:text-[26px] text-[#232522] mb-4 leading-tight tracking-tight">
                      Traditional Generators
                    </h3>
                    <ul className="space-y-3">
                      {GENERATOR_CONS.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-[14.5px] text-[#54524C]">
                          <X className="w-4 h-4 text-[#A63A32] shrink-0 mt-1" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#D6CCB9]">
                    <Link
                      to="/book"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-[#232522] text-[#232522] hover:bg-[#232522] hover:text-[#F7F4ED] font-medium text-sm transition-colors whitespace-nowrap"
                    >
                      <span>Request Backup Design</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel Slate Technical Comparison: Solar Battery Backup */}
            <div className="surface-dark es-m4-panel-slant-2col rounded-lg lg:rounded-none bg-[#303A42] text-[#F7F4ED] px-7 py-8 sm:px-10 lg:px-12 xl:px-14 lg:py-10 flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center gap-6 flex-1">
                <BatteryVerticalBoltIcon className="w-48 h-48 text-[#F7F4ED] shrink-0 mx-auto sm:mx-0" />
                <div className="flex-1 flex flex-col justify-between h-full">
                  <div>
                    <h3 className="font-semibold text-2xl sm:text-[26px] text-[#F7F4ED] mb-4 leading-tight tracking-tight">
                      Solar Battery Backup
                    </h3>
                    <ul className="space-y-3">
                      {BATTERY_PROS.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-[14.5px] text-[#F7F4ED]/90">
                          <Check className="w-4 h-4 text-[#B7A486] shrink-0 mt-1" strokeWidth={2.4} aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 pt-3 border-t border-[#F7F4ED]/15 text-[13px] text-[#D4C3A6] font-medium">
                      Lower cost of ownership over 10 years by over 40% vs. fuel generators.
                    </p>
                  </div>

                  <div className="mt-6">
                    <Link
                      to="/shop"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-sm transition-colors whitespace-nowrap"
                    >
                      <span>Explore Battery Backup</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Smart Monitoring (Left Copy + Dashboard Phone Visual on Right) */}
      <section className="py-14 lg:py-16 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2.5 mb-2.5">
                <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                  Smart Monitoring
                </span>
              </div>
              <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.12] tracking-tight mb-3.5">
                Stay in control from anywhere
              </h2>
              <p className="text-[16px] text-[#54524C] leading-[1.6] mb-6 max-w-[54ch]">
                Our smart inverters detect a grid failure in less than 20 milliseconds—faster than you can blink. Prioritize critical loads, check power status, and monitor backup capacity from a simple interface.
              </p>

              <ul className="space-y-2.5 mb-7 text-[14.5px] text-[#232522]">
                {[
                  'Automatic operation—no manual switches needed.',
                  'Prioritize critical loads like medical equipment or servers.',
                  'Quietly recharge via solar even while the grid is down.',
                  'Expandable capacity—add more batteries anytime.',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#785B32] shrink-0 mt-1" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/book"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-[#232522] bg-transparent hover:bg-[#232522] text-[#232522] hover:text-[#F7F4ED] font-semibold text-[15px] transition-colors whitespace-nowrap"
              >
                <span>Request Backup Design</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Right Smart Monitoring Phone Visual */}
            <div className="lg:col-span-7">
              <div className="flex items-center justify-center rounded-xl overflow-hidden">
                <img
                  src={SMART_MONITORING_PHONE_IMAGE}
                  alt="Essential Solar smart battery monitoring dashboard on a smartphone"
                  className="w-full max-w-[540px] max-h-[540px] h-auto object-contain block rounded-xl"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Battery Education: Gel vs. Lithium Batteries */}
      <section className="py-14 lg:py-16 bg-[#EAE4D9] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy + Gel & Lithium Rows */}
            <div className="lg:col-span-5 lg:pr-8 lg:border-r lg:border-[#D6CCB9]">
              <div className="inline-flex items-center gap-2.5 mb-2.5">
                <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                  Battery Options
                </span>
              </div>
              <h2 className="text-[30px] sm:text-[38px] font-semibold text-[#232522] leading-[1.12] tracking-tight mb-3">
                Gel vs. lithium batteries
              </h2>
              <p className="text-[15.5px] text-[#54524C] leading-[1.6] mb-6">
                Explore battery storage options before choosing your backup system. Our engineers break down cycle life, depth of discharge, warranty value, and real performance in Jamaica.
              </p>

              <div className="divide-y divide-[#D6CCB9] border-y border-[#D6CCB9] mb-6">
                <div className="flex items-start gap-4 py-4">
                  <GelBatteryIcon className="w-11 h-11 text-[#232522] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-[17px] text-[#232522] mb-0.5 tracking-tight">
                      Gel Batteries
                    </h3>
                    <p className="text-[13.5px] text-[#54524C] leading-relaxed">
                      A durable, low-maintenance option with a strong safety record for entry-level backup.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4 py-4">
                  <LithiumBatteryIcon className="w-11 h-11 text-[#232522] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-[17px] text-[#232522] mb-0.5 tracking-tight">
                      Lithium Batteries (LiFePO4)
                    </h3>
                    <p className="text-[13.5px] text-[#54524C] leading-relaxed">
                      A lighter, more compact option with higher efficiency, deeper discharge, and a longer lifespan.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-sm transition-colors whitespace-nowrap"
                >
                  <span>Shop Battery Systems</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-[#232522] bg-[#F7F4ED] hover:bg-[#232522] text-[#232522] hover:text-[#F7F4ED] font-medium text-sm transition-colors whitespace-nowrap"
                >
                  <span>System Diagnostics</span>
                </Link>
              </div>
            </div>

            {/* Right Video Card */}
            <div className="lg:col-span-7">
              <YouTubeEmbed
                videoId="PDb9uWD9Iv4"
                title="Gel vs. Lithium Batteries — Essential Solar Jamaica"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Closing Angled Photo & Ink Charcoal Assessment Banner */}
      <section className="surface-dark relative bg-[#232522] text-[#F7F4ED] overflow-hidden">
        <div className="hidden lg:block lg:absolute lg:inset-0 es-m4-closing-photo pointer-events-none select-none">
          <img
            src={batteryClosingImg}
            alt="LiFePO4 backup battery installation in Jamaica"
            className="w-full h-full object-cover object-center block"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="lg:hidden w-full aspect-[16/7] overflow-hidden">
          <img
            src={batteryClosingImg}
            alt="LiFePO4 backup battery installation in Jamaica"
            className="w-full h-full object-cover object-center block"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-14">
          <div className="lg:ml-[39%] lg:max-w-[58%]">
            <div className="border-l border-[#B7A486] pl-5">
              <h2 className="text-[28px] sm:text-[36px] font-semibold text-[#F7F4ED] leading-[1.14] tracking-tight mb-2.5">
                Ready for uninterrupted backup power?
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#F7F4ED]/80 leading-[1.6] mb-5 max-w-xl">
                Speak with our Kingston engineering team to size a LiFePO4 battery bank that keeps your home, villa, or commercial facility running when it matters most.
              </p>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[15px] transition-colors whitespace-nowrap"
              >
                <span>Request a Free Assessment</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
