import { Layout } from '../components/Layout';
import SEO from '../components/SEO';
import { buildServiceSchema } from '../lib/seoSchemas';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, FileText, Star, CheckCircle2 } from 'lucide-react';
import { YouTubeEmbed } from '../components/YouTubeEmbed';
import { useSiteMedia } from '../context/SiteMediaContext';
import {
  FactorySolarIcon,
  RetailSolarIcon,
  OfficeBuildingIcon,
  HospitalityVillaIcon,
  RoiTrendIcon,
  CoinsStackIcon,
  SustainabilityLeafIcon,
  ConsultationBubbleIcon,
} from '../components/SolarIcons';

const COMMERCIAL_HERO_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FCoastal%20rooftop%20solar%20array.png?alt=media&token=a1ab16da-61a0-482d-ac22-35e5f68ef3fc';

const SECTORS = [
  {
    Icon: FactorySolarIcon,
    title: 'Manufacturing',
    text: 'Lock in electricity rates for decades and keep production running with reliable, cost-efficient solar power.',
  },
  {
    Icon: RetailSolarIcon,
    title: 'Retail & Malls',
    text: 'Offset heavy daytime cooling costs while demonstrating your sustainability commitment across locations.',
  },
  {
    Icon: OfficeBuildingIcon,
    title: 'Offices',
    text: 'Ensure business continuity and power your workspace with dependable, zero-downtime transition systems.',
  },
  {
    Icon: HospitalityVillaIcon,
    title: 'Villas & Hotels',
    text: 'Lower energy costs and deliver uninterrupted guest experiences without the disruption of grid outages.',
  },
];

const BUSINESS_CASE_METRICS = [
  {
    Icon: RoiTrendIcon,
    value: '3.8 Yrs',
    label: 'Typical Payback Period',
    detail: '20%+ IRR with 3–5 year typical payback and accelerated depreciation tax incentives.',
  },
  {
    Icon: CoinsStackIcon,
    value: '$45M JMD',
    label: 'Avg. 25-Year Savings',
    detail: 'Hedge against future utility rate hikes and currency fluctuations over a 30-year project life.',
  },
  {
    Icon: SustainabilityLeafIcon,
    value: '99.98%',
    label: 'System Uptime',
    detail: 'Engineered for enterprise resilience with 24/7 monitoring and proactive Kingston support.',
  },
];

export default function Commercial() {
  const { resolveSiteMedia } = useSiteMedia();
  const portmoreClosingImg = resolveSiteMedia('/assets/legacy/portmore-1.jpg');
  return (
    <Layout>
      <SEO
        title="Commercial Solar Solutions Jamaica"
        description="Scale your Jamaican business with commercial solar power. 20%+ IRR, 3–5 year typical payback, and zero-downtime backup systems."
        canonicalPath="/commercial"
        schema={buildServiceSchema(
          'Commercial Solar Installations Jamaica',
          '3-phase commercial solar PV and battery storage engineered for manufacturing, retail, offices, and hospitality across Jamaica.',
          '/commercial'
        )}
      />

      {/* 1. Feathered Split Hero (Matching Home & Residential Hero Design) */}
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
              src={COMMERCIAL_HERO_IMAGE}
              alt="Coastal commercial rooftop solar array installation in Jamaica"
              className="w-full h-full object-cover object-center block"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-7 lg:py-16">
            <div className="max-w-xl lg:max-w-[44%]">
              <div className="w-10 h-[1.5px] bg-[#B7A486] mb-4" aria-hidden="true" />
              <h1 className="text-[40px] sm:text-5xl xl:text-[58px] font-semibold text-[#232522] leading-[1.06] tracking-tight text-balance">
                Scale your business with <span className="text-[#785B32]">clean power</span>
              </h1>
              <p className="text-[17px] sm:text-[18px] text-[#54524C] mt-4 mb-7 leading-[1.55] max-w-[56ch]">
                Transform energy from a variable operating cost into a predictable business advantage. We help Jamaican enterprises achieve ROI and sustainability at scale.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-[15px] leading-[1.35] transition-colors whitespace-nowrap shadow-xs"
                >
                  <span>Request Enterprise Audit</span>
                  <ChevronRight className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-[#B7A486] bg-[#EAE4D9] hover:bg-[#DFD7C8] text-[#232522] font-medium text-[15px] leading-[1.35] transition-colors whitespace-nowrap shadow-xs group"
                >
                  <FileText className="w-4 h-4 text-[#785B32]" aria-hidden="true" />
                  <span>Download Corporate Deck</span>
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
              src={COMMERCIAL_HERO_IMAGE}
              alt="Coastal commercial rooftop solar array installation in Jamaica"
              className="w-full h-full object-cover object-center block"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* 2. Four-Column Sector Grid */}
      <section className="py-14 lg:py-16 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-11">
            <div className="w-10 h-[1.5px] bg-[#B7A486] mx-auto mb-3.5" aria-hidden="true" />
            <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.12] tracking-tight text-balance">
              Energy strategy for every sector
            </h2>
            <p className="text-[16px] text-[#54524C] mt-2.5 leading-[1.6]">
              From manufacturing facilities to hotel chains, we design systems that meet industrial-scale demands across Jamaica.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#D6CCB9]">
            {SECTORS.map(({ Icon, title, text }) => (
              <Link
                key={title}
                to="/contact"
                className="group flex flex-col items-center text-center px-6 py-7 lg:py-4 hover:bg-[#EAE4D9]/65 transition-colors"
              >
                <Icon className="w-14 h-14 text-[#232522] mb-4 shrink-0" />
                <h3 className="font-semibold text-[20px] text-[#232522] mb-2 leading-tight tracking-tight group-hover:text-[#785B32] transition-colors">
                  {title}
                </h3>
                <p className="text-[14px] text-[#54524C] leading-[1.6] max-w-[26ch]">
                  {text}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Full-Width Panel Slate Business Case Band */}
      <section className="surface-dark py-14 lg:py-16 bg-[#303A42] text-[#F7F4ED] border-b border-[#F7F4ED]/10">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Left heading column with diagonal rule on desktop */}
            <div className="lg:col-span-4 relative lg:pr-10">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#D4C3A6]">
                  The Business Case for Solar
                </span>
              </div>
              <h2 className="text-[32px] sm:text-[38px] font-semibold text-[#F7F4ED] leading-[1.1] tracking-tight">
                A stronger bottom line with solar
              </h2>
              <p className="text-[14px] text-[#F7F4ED]/78 mt-3 leading-[1.6]">
                Solar is a 20%+ IRR investment — with Jamaica&apos;s utility rates, commercial arrays typically pay back in 3–5 years and deliver free power for 20+ years after.
              </p>
              <div
                className="hidden lg:block absolute top-2 bottom-2 right-2 w-[1px] bg-[#B7A486]/35 es-m4-biz-divider"
                aria-hidden="true"
              />
            </div>

            {/* Right outcome cards + summary caption */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {BUSINESS_CASE_METRICS.map(({ Icon, value, label, detail }) => (
                  <div
                    key={label}
                    className="bg-[#242C33] border border-[#F7F4ED]/12 rounded-lg p-6 text-center flex flex-col items-center"
                  >
                    <Icon className="w-10 h-10 text-[#F7F4ED] mb-3 shrink-0" />
                    <div className="font-bodoni font-semibold text-[30px] sm:text-[34px] text-[#F7F4ED] leading-none tabular-nums">
                      {value}
                    </div>
                    <div className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6] mt-2.5 mb-2">
                      {label}
                    </div>
                    <p className="text-[13px] text-[#F7F4ED]/75 leading-[1.55]">
                      {detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#F7F4ED]/12 text-center sm:text-left">
                <p className="text-[14px] text-[#F7F4ED]/80">
                  A proven investment for long-term cost control, operational resilience, and 30-year project life.
                </p>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#D4C3A6] hover:text-[#F7F4ED] underline underline-offset-4 whitespace-nowrap transition-colors"
                >
                  <span>Speak to an Energy Strategist</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Project: Spanish Town Logistics Center + Case Studies & Testimonial Row */}
      <section className="py-14 lg:py-16 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2.5 mb-2">
              <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                Success at Scale
              </span>
            </div>
            <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.12] tracking-tight">
              Spanish Town Logistics Center
            </h2>
          </div>

          {/* Compact 16:9 Solar Installation Photo + Angled Ink Charcoal Detail Panel */}
          <div className="surface-dark relative rounded-lg overflow-hidden bg-[#232522] text-[#F7F4ED] border border-[#D6CCB9] mb-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left 16:9 solar installation photo */}
              <div className="lg:col-span-5 relative aspect-video lg:h-full overflow-hidden">
                <img
                  src={resolveSiteMedia('/assets/legacy/gwest-1.jpg')}
                  alt="Large-scale commercial solar array installation in Jamaica"
                  className="absolute inset-0 w-full h-full object-cover object-center lg:es-m4-featured-photo block"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Right compact angled detail panel */}
              <div className="lg:col-span-7 p-5 sm:p-6 lg:py-6 lg:pr-8 lg:pl-4 flex flex-col justify-center">
                <div className="w-8 h-[1.5px] bg-[#B7A486] mb-2.5" aria-hidden="true" />
                <div className="text-[11px] font-medium tracking-[0.10em] uppercase text-[#D4C3A6] mb-1.5">
                  Manufacturing <span aria-hidden="true">·</span> 250kW System
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#F7F4ED] leading-tight tracking-tight mb-2">
                  Spanish Town Logistics Center
                </h3>
                <p className="text-[14px] text-[#F7F4ED]/80 leading-[1.55] mb-4 max-w-2xl">
                  Reduced peak-hour grid dependence by 75%, resulting in a monthly saving of $2.4M JMD and stronger operational resilience.
                </p>

                <div className="grid grid-cols-2 gap-5 py-3 mb-4 border-y border-[#F7F4ED]/15 max-w-md">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#B7A486] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="font-bodoni font-semibold text-[22px] text-[#F7F4ED] leading-none tabular-nums">
                        $28.8M
                      </div>
                      <div className="text-[10.5px] uppercase font-medium tracking-[0.10em] text-[#D4C3A6] mt-1">
                        Annual Savings
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 border-l border-[#F7F4ED]/15 pl-4">
                    <CheckCircle2 className="w-4 h-4 text-[#B7A486] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="font-bodoni font-semibold text-[22px] text-[#F7F4ED] leading-none tabular-nums">
                        -140T
                      </div>
                      <div className="text-[10.5px] uppercase font-medium tracking-[0.10em] text-[#D4C3A6] mt-1">
                        CO2 Per Year
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <Link
                    to="/case-studies"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[14px] transition-colors whitespace-nowrap"
                  >
                    <span>View Project Details</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Two Commercial Video Cards + Customer Testimonial in the Same Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-4">
              <YouTubeEmbed
                videoId="CJRtzsAyKok"
                title="Solar PV System for Business — Essential Solar Jamaica"
              />
              <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#785B32] mt-3 mb-1">
                Commercial PV System
              </div>
              <h3 className="text-[18px] font-semibold text-[#232522] mb-1 leading-snug tracking-tight">
                Put your commercial roof to work
              </h3>
              <p className="text-[13.5px] text-[#54524C] leading-relaxed">
                Custom photovoltaic arrays engineered for retail plazas, warehouses, and offices across Jamaica to offset peak daytime demand charges.
              </p>
            </div>

            <div className="lg:col-span-4">
              <YouTubeEmbed
                videoId="wturM98k9JA"
                title="Commercial Solar ROI Case Study — ~J$1M/mo Savings"
              />
              <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#785B32] mt-3 mb-1">
                Video Case Study <span aria-hidden="true">·</span> ~J$1M/mo Saved
              </div>
              <h3 className="text-[18px] font-semibold text-[#232522] mb-1 leading-snug tracking-tight">
                3-Phase commercial system ROI walkthrough
              </h3>
              <p className="text-[13.5px] text-[#54524C] leading-relaxed">
                Inside a ~J$20M commercial solar installation saving roughly J$1M per month in JPS electricity costs with strong multi-year payback.
              </p>
            </div>

            <div className="lg:col-span-4 lg:pl-7 lg:border-l lg:border-[#B7A486] pt-5 lg:pt-0 border-t border-[#D6CCB9] lg:border-t-0">
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                  Customer Testimonial
                </span>
              </div>

              <div className="flex items-start gap-3.5 mb-4">
                <ConsultationBubbleIcon className="w-10 h-10 text-[#232522] shrink-0" />
                <div>
                  <h3 className="text-xl font-semibold text-[#232522] leading-tight tracking-tight">
                    Customer testimonial
                  </h3>
                  <div className="flex items-center gap-1 mt-1 text-[#785B32]" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ))}
                    <span className="ml-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#54524C]">
                      Yotpo
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-[15px] text-[#232522] leading-[1.6] mb-3">
                &ldquo;Solar PV has proven to be a cost-efficient and reliable renewable energy source for business operations, lowering ongoing utility overhead.&rdquo;
              </p>
              <p className="text-[13px] font-medium text-[#54524C] mb-4">
                Kerean J. — Verified Business Customer · June 30, 2024
              </p>
              <Link
                to="/case-studies#past-installations"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#6B502B] underline underline-offset-4 hover:text-[#232522] transition-colors"
              >
                <span>View Retail Installations</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Closing Angled Photo & Ink Charcoal Assessment Banner */}
      <section className="surface-dark relative bg-[#232522] text-[#F7F4ED] overflow-hidden">
        <div className="hidden lg:block lg:absolute lg:inset-0 es-m4-closing-photo pointer-events-none select-none">
          <img
            src={portmoreClosingImg}
            alt="Commercial rooftop solar panels in Portmore, Jamaica"
            className="w-full h-full object-cover object-center block"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="lg:hidden w-full aspect-[16/7] overflow-hidden">
          <img
            src={portmoreClosingImg}
            alt="Commercial rooftop solar panels in Portmore, Jamaica"
            className="w-full h-full object-cover object-center block"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-14">
          <div className="lg:ml-[39%] lg:max-w-[58%]">
            <div className="border-l border-[#B7A486] pl-5">
              <h2 className="text-[28px] sm:text-[36px] font-semibold text-[#F7F4ED] leading-[1.14] tracking-tight mb-2.5">
                Request a commercial solar assessment
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#F7F4ED]/80 leading-[1.6] mb-5 max-w-xl">
                Never lose a working hour to grid failure. Tell us about your operation and energy goals, and our engineers will recommend the right commercial solar and backup solution with 24/7 monitoring and proactive support.
              </p>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[15px] transition-colors whitespace-nowrap"
              >
                <span>Request Assessment</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
