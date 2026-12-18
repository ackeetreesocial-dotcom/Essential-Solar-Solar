import { Layout } from '../components/Layout';
import SEO from '../components/SEO';
import { buildServiceSchema } from '../lib/seoSchemas';
import {
  Calculator,
  ArrowRight,
  ChevronRight,
  Clock,
  Calendar,
  SlidersHorizontal,
  Leaf,
  Zap,
  Layers,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ChecklistApproveIcon,
  CoinsStackIcon,
  HomeSolarPanelIcon,
  ResidentialSolarIcon,
} from '../components/SolarIcons';

const FINANCING_HERO_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FSmiling%20Jamaican%20Family%20by%20a%20Solar%20Home.png?alt=media&token=a54598bc-3089-45f3-83b6-a37e5ce10aa3';

const FINANCING_CLOSING_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FTropical%20Solar%20Array%20and%20Pool.png?alt=media&token=15d35514-cc1b-4072-84e2-70ba626cb0e8';

const FINANCING_BENEFITS = [
  {
    Icon: ChecklistApproveIcon,
    title: 'Flexible Options',
    text: 'Partner with NCB, Sagicor, Scotiabank, CIBC, and JN Bank to match your monthly budget.',
  },
  {
    Icon: CoinsStackIcon,
    title: 'Greater Access',
    text: 'Many clients qualify for $0 down payment plans where bill savings cover loan payments.',
  },
  {
    Icon: HomeSolarPanelIcon,
    title: 'Long-Term Value',
    text: 'Transition from paying rent on JPS power to owning your own clean energy asset.',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    Icon: ChecklistApproveIcon,
    title: 'Pre-Approval',
    text: 'We work with NCB, Sagicor, and Scotiabank to get you pre-approved within 48 hours.',
    ctaLabel: 'Learn More',
    to: '/book',
    featured: false,
  },
  {
    step: '02',
    Icon: CoinsStackIcon,
    title: 'Zero Out-of-Pocket Options',
    text: 'Many clients choose plans with no down payment required, keeping your cash for other needs.',
    ctaLabel: 'Explore Options',
    to: '/book',
    featured: true,
  },
  {
    step: '03',
    Icon: HomeSolarPanelIcon,
    title: 'Self-Funding',
    text: 'The money you were paying JPS now pays for your own solar asset. It is a net-zero cost transition.',
    ctaLabel: 'Compare Costs',
    to: '#financing-comparison',
    featured: false,
  },
];

const FINANCE_PARTNERS = [
  {
    name: 'NCB Jamaica',
    logo: 'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FNCB_Jamaica_Transparent_1000x1000.png?alt=media&token=99d2a7a2-e769-4dfd-822b-a4ed33b3954d',
  },
  {
    name: 'Sagicor Bank',
    logo: 'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FSagicor_Bank_Transparent_1000x1000.png?alt=media&token=9ec4c449-cb15-4737-a786-a4ec3ee1ef30',
  },
  {
    name: 'Scotiabank',
    logo: 'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FScotiabank_Transparent_1000x1000.png?alt=media&token=8626d529-1a2e-4f8a-999e-28b801b57fe3',
  },
  {
    name: 'CIBC',
    logo: 'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FCIBC_Transparent_1000x1000.png?alt=media&token=9eed4e72-7970-4c14-aa19-4a66c00a5eff',
  },
  {
    name: 'JN Bank',
    logo: 'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FJN_Bank_Transparent_1000x1000.png?alt=media&token=7c2bb4b8-f893-4303-80a0-622a8bf52013',
  },
];

export default function Financing() {
  const scrollToComparison = () => {
    document
      .getElementById('financing-comparison')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Layout>
      <SEO
        title="Solar Financing Options Jamaica"
        description="Go solar for $0 down in Jamaica with NCB, Sagicor, Scotiabank, CIBC, and JN Bank. Compare 10-year JPS costs vs. a 7-year Essential Solar loan."
        canonicalPath="/financing"
        schema={buildServiceSchema(
          'Solar Financing Assistance Jamaica',
          'Flexible $0-down solar loan pre-approval support with leading Jamaican banks including NCB, Sagicor, Scotiabank, CIBC, and JN Bank.',
          '/financing'
        )}
      />

      {/* 1. Feathered Split Hero (Matching Home, Residential, Commercial & Battery Hero Design) */}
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
              src={FINANCING_HERO_IMAGE}
              alt="Smiling Jamaican family standing outside their solar-powered home"
              className="w-full h-full object-cover object-center block"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-7 lg:py-16">
            <div className="max-w-xl lg:max-w-[44%]">
              <div className="w-10 h-[1.5px] bg-[#B7A486] mb-4" aria-hidden="true" />
              <h1 className="text-[40px] sm:text-5xl xl:text-[60px] font-semibold text-[#232522] leading-[1.06] tracking-tight text-balance">
                Go solar for <span className="font-bodoni font-semibold text-[#785B32]">$0 down</span>
              </h1>
              <p className="text-[17px] sm:text-[18px] text-[#54524C] mt-4 mb-7 leading-[1.55] max-w-[54ch]">
                Don&apos;t let the upfront cost hold you back. We partner with Jamaica&apos;s leading financial institutions to provide solar loans where your bill savings cover the loan payments.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-[15px] leading-[1.35] transition-colors whitespace-nowrap shadow-xs"
                >
                  <span>Check Eligibility</span>
                  <ChevronRight className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={scrollToComparison}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-[#B7A486] bg-[#EAE4D9] hover:bg-[#DFD7C8] text-[#232522] font-medium text-[15px] leading-[1.35] cursor-pointer transition-colors whitespace-nowrap shadow-xs group"
                >
                  <Calculator className="w-4 h-4 text-[#785B32]" aria-hidden="true" />
                  <span>Compare 10-Year Cost</span>
                </button>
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
              src={FINANCING_HERO_IMAGE}
              alt="Smiling Jamaican family standing outside their solar-powered home"
              className="w-full h-full object-cover object-center block"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* 2. Horizontal Benefits Row */}
      <section className="py-12 lg:py-14 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
            {/* Left Intro */}
            <div className="lg:col-span-3 lg:pr-8 lg:border-r lg:border-[#D6CCB9]">
              <div className="w-9 h-[1.5px] bg-[#B7A486] mb-3" aria-hidden="true" />
              <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#232522] leading-[1.15] tracking-tight mb-2.5">
                Flexible solar financing for Jamaican homes
              </h2>
              <p className="text-[14.5px] text-[#54524C] leading-[1.6]">
                Choose a funding approach that fits your goals, budget, and timeline for going solar.
              </p>
            </div>

            {/* 3 Icon-Led Benefits */}
            <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#D6CCB9]">
              {FINANCING_BENEFITS.map(({ Icon, title, text }) => (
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

      {/* 3. Financing Process: Three Aligned Angled Cards */}
      <section className="py-14 lg:py-16 bg-[#EAE4D9] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-11">
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                The Smart Financing Process
              </span>
            </div>
            <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.12] tracking-tight">
              The smart financing process
            </h2>
            <p className="text-[16px] text-[#54524C] mt-2 leading-[1.6]">
              We make it easy to transition from paying rent on power to owning your infrastructure.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-4 items-stretch">
            {PROCESS_STEPS.map(({ step, Icon, title, text, ctaLabel, to, featured }) => (
              <div
                key={step}
                className={`es-m4-panel-slant-3col rounded-lg lg:rounded-none px-7 py-8 lg:px-12 lg:py-10 flex flex-col justify-between text-center h-full ${
                  featured
                    ? 'surface-dark bg-[#232522] text-[#F7F4ED]'
                    : 'bg-[#F7F4ED] text-[#232522] border border-[#D6CCB9] lg:border-0'
                }`}
              >
                <div className="flex flex-col items-center">
                  <div className="mb-4">
                    <Icon className={`w-12 h-12 ${featured ? 'text-[#F7F4ED]' : 'text-[#232522]'}`} />
                  </div>
                  <div
                    className={`text-[11px] font-medium uppercase tracking-[0.10em] mb-1.5 ${
                      featured ? 'text-[#D4C3A6]' : 'text-[#785B32]'
                    }`}
                  >
                    Step {step}
                  </div>
                  <h3
                    className={`text-2xl font-semibold mb-2.5 leading-tight tracking-tight ${
                      featured ? 'text-[#F7F4ED]' : 'text-[#232522]'
                    }`}
                  >
                    {title}
                  </h3>
                  <p
                    className={`text-[14.5px] leading-[1.6] mb-7 max-w-[30ch] ${
                      featured ? 'text-[#F7F4ED]/80' : 'text-[#54524C]'
                    }`}
                  >
                    {text}
                  </p>
                </div>

                <div className="mt-auto">
                  {to.startsWith('#') ? (
                    <button
                      type="button"
                      onClick={scrollToComparison}
                      className="w-full py-2.5 px-5 rounded-md border border-[#232522] bg-transparent hover:bg-[#232522] text-[#232522] hover:text-[#F7F4ED] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>{ctaLabel}</span>
                    </button>
                  ) : (
                    <Link
                      to={to}
                      className={`w-full py-2.5 px-5 rounded-md font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                        featured
                          ? 'bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522]'
                          : 'border border-[#232522] bg-transparent hover:bg-[#232522] text-[#232522] hover:text-[#F7F4ED]'
                      }`}
                    >
                      <span>{ctaLabel}</span>
                      {featured && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Cost Comparison: The Traditional Path vs. The Essential Solar Path */}
      <section id="financing-comparison" className="py-14 lg:py-16 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-11">
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                Compare Your Options
              </span>
            </div>
            <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.12] tracking-tight">
              Compare your options
            </h2>
            <p className="text-[16px] text-[#54524C] mt-2 leading-[1.6]">
              A clear look at paying JPS for 10 years versus financing your Essential Solar system over 7 years.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-4 items-stretch mb-12">
            {/* Left Light Panel: The Traditional Path */}
            <div className="es-m4-panel-slant-2col rounded-lg lg:rounded-none bg-[#EAE4D9] border border-[#D6CCB9] lg:border-0 px-7 py-8 sm:px-10 lg:px-14 lg:py-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4 pb-5 mb-5 border-b border-[#D6CCB9]">
                  <HomeSolarPanelIcon className="w-12 h-12 text-[#232522] shrink-0" />
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#54524C]">
                      Paying JPS for 10 Years
                    </div>
                    <h3 className="font-semibold text-2xl sm:text-[26px] text-[#232522] leading-tight tracking-tight">
                      The Traditional Path
                    </h3>
                  </div>
                </div>

                <div className="divide-y divide-[#D6CCB9]">
                  <div className="py-4 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <Clock className="w-5 h-5 text-[#785B32] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="font-semibold text-[15px] text-[#232522]">
                          Estimated Monthly Bill
                        </div>
                        <p className="text-[13px] text-[#54524C] mt-0.5">
                          Ongoing monthly utility expense with no rate lock.
                        </p>
                      </div>
                    </div>
                    <div className="font-bodoni font-semibold text-2xl text-[#232522] tabular-nums whitespace-nowrap">
                      $65,000
                    </div>
                  </div>

                  <div className="py-4 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <Calendar className="w-5 h-5 text-[#785B32] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="font-semibold text-[15px] text-[#232522]">
                          Interest / Equity ROI
                        </div>
                        <p className="text-[13px] text-[#54524C] mt-0.5">
                          Zero asset ownership after a decade of payments.
                        </p>
                      </div>
                    </div>
                    <div className="font-semibold text-base text-[#232522] whitespace-nowrap">
                      0% (Lost Money)
                    </div>
                  </div>

                  <div className="py-4 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <SlidersHorizontal className="w-5 h-5 text-[#785B32] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="font-semibold text-[15px] text-[#232522]">
                          10 Year Total Cost
                        </div>
                        <p className="text-[13px] text-[#54524C] mt-0.5">
                          Calculated at current JPS rates with 5% annual inflation.
                        </p>
                      </div>
                    </div>
                    <div className="font-bodoni font-semibold text-3xl text-[#232522] tabular-nums whitespace-nowrap">
                      $7.8M+
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel Slate Technical Comparison: The Essential Solar Path */}
            <div className="surface-dark es-m4-panel-slant-2col rounded-lg lg:rounded-none bg-[#303A42] text-[#F7F4ED] px-7 py-8 sm:px-10 lg:px-14 lg:py-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4 pb-5 mb-5 border-b border-[#F7F4ED]/15">
                  <ResidentialSolarIcon className="w-12 h-10 text-[#F7F4ED] shrink-0" />
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6]">
                      Recommended · Solar Loan for 7 Years
                    </div>
                    <h3 className="font-semibold text-2xl sm:text-[26px] text-[#F7F4ED] leading-tight tracking-tight">
                      The Essential Solar Path
                    </h3>
                  </div>
                </div>

                <div className="divide-y divide-[#F7F4ED]/15">
                  <div className="py-4 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <Leaf className="w-5 h-5 text-[#B7A486] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="font-semibold text-[15px] text-[#F7F4ED]">
                          Monthly Loan Payment
                        </div>
                        <p className="text-[13px] text-[#F7F4ED]/75 mt-0.5">
                          Lower monthly barrier—typically less than your JPS bill.
                        </p>
                      </div>
                    </div>
                    <div className="font-bodoni font-semibold text-2xl text-[#F7F4ED] tabular-nums whitespace-nowrap">
                      $58,000
                    </div>
                  </div>

                  <div className="py-4 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <Zap className="w-5 h-5 text-[#B7A486] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="font-semibold text-[15px] text-[#F7F4ED]">
                          Post-Loan Monthly Cost
                        </div>
                        <p className="text-[13px] text-[#F7F4ED]/75 mt-0.5">
                          Own your solar system outright after year 7.
                        </p>
                      </div>
                    </div>
                    <div className="font-semibold text-base text-[#D4C3A6] whitespace-nowrap">
                      $0 (Free Power)
                    </div>
                  </div>

                  <div className="py-4 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <Layers className="w-5 h-5 text-[#B7A486] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="font-semibold text-[15px] text-[#F7F4ED]">
                          10 Year Total Cost
                        </div>
                        <p className="text-[13px] text-[#F7F4ED]/75 mt-0.5">
                          $3,000,000 saved — equity built over 10 years instead of lost utility spend.
                        </p>
                      </div>
                    </div>
                    <div className="font-bodoni font-semibold text-3xl text-[#F7F4ED] tabular-nums whitespace-nowrap">
                      $4.8M
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Finance Partners Strip */}
          <div className="text-center pt-4">
            <div className="inline-flex items-center gap-2.5 mb-5">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <h3 className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#785B32]">
                Our Finance Partners
              </h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-y border-[#D6CCB9] divide-y sm:divide-y-0 sm:divide-x divide-[#D6CCB9]">
              {FINANCE_PARTNERS.map((partner) => (
                <div
                  key={partner.name}
                  className="h-24 sm:h-28 px-5 py-3 flex items-center justify-center last:col-span-2 sm:last:col-span-1"
                >
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="max-h-20 sm:max-h-24 w-auto max-w-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Closing Angled Photo & Ink Charcoal Application Banner */}
      <section className="surface-dark relative bg-[#232522] text-[#F7F4ED] overflow-hidden">
        <div className="hidden lg:block lg:absolute lg:inset-0 es-m4-closing-photo pointer-events-none select-none">
          <img
            src={FINANCING_CLOSING_IMAGE}
            alt="Tropical residential solar panel array overlooking a poolside home in Jamaica"
            className="w-full h-full object-cover object-center block"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="lg:hidden w-full aspect-[16/7] overflow-hidden">
          <img
            src={FINANCING_CLOSING_IMAGE}
            alt="Tropical residential solar panel array overlooking a poolside home in Jamaica"
            className="w-full h-full object-cover object-center block"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-14">
          <div className="lg:ml-[39%] lg:max-w-[58%]">
            <div className="border-l border-[#B7A486] pl-5">
              <h2 className="text-[28px] sm:text-[36px] font-semibold text-[#F7F4ED] leading-[1.14] tracking-tight mb-2.5">
                Start your solar financing application
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#F7F4ED]/80 leading-[1.6] mb-5 max-w-xl">
                Book a free assessment to get an official itemized proposal ready for submission to our Jamaican banking partners.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[15px] transition-colors whitespace-nowrap"
                >
                  <span>Check Eligibility</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/residential"
                  className="es-btn-outline-light whitespace-nowrap"
                >
                  <span>View Residential Packages</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
