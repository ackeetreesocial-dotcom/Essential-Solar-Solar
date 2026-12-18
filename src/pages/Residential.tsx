import { Layout } from '../components/Layout';
import { YouTubeEmbed } from '../components/YouTubeEmbed';
import {
  BillBoltIcon,
  GridTowerBoltIcon,
  PropertyChartIcon,
  SustainabilityLeafIcon,
  ResidentialSolarIcon,
  CommercialSolarIcon,
  ConsultationBubbleIcon,
} from '../components/SolarIcons';
import { CheckCircle, ArrowRight, ChevronRight, Star, LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GoogleReviewsCarousel } from '../components/GoogleReviewsCarousel';
import { ResidentialSolarBoxBanner } from '../components/ResidentialSolarBoxBanner';
import { useSiteMedia } from '../context/SiteMediaContext';
import SEO from '../components/SEO';
import { buildServiceSchema } from '../lib/seoSchemas';

const RESIDENTIAL_HERO_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FSolar%20rooftop%20above%20a%20Jamaican%20valley.png?alt=media&token=52acefb8-67e1-4d7b-bdd0-6bfef5adff4c';

const RESIDENTIAL_FINANCING_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FResidential_Solar_Website_1920x1080.webp?alt=media&token=db1b975d-1a0f-457a-9b4c-2e0b22be16f2';

const RESIDENTIAL_PACKAGES = [
  {
    name: 'Starter',
    price: 'From $850k JMD',
    featured: false,
    Icon: ResidentialSolarIcon,
    desc: 'Perfect for small homes or those starting their solar journey.',
    features: [
      '3kW Solar Array',
      'Hybrid Solar Inverter',
      'Smart System Monitoring',
      'Full Installation',
      'Net Billing Ready',
    ],
  },
  {
    name: 'Energy Freedom',
    price: 'From $1.8M JMD',
    featured: true,
    Icon: ResidentialSolarIcon,
    desc: 'Our most popular package. Full independence for the average family.',
    features: [
      '5kW-8kW Solar Array',
      'LFP High-Cycle Battery Backup',
      'Critical Load Backup',
      'Priority 24/7 Support',
      'Annual Efficiency Check',
    ],
  },
  {
    name: 'Villa Elite',
    price: 'Custom Pricing',
    featured: false,
    Icon: CommercialSolarIcon,
    desc: 'Comprehensive power for large luxury properties and high-usage homes.',
    features: [
      '12kW+ High-Output Array',
      'Dual Battery Backup (24h+)',
      'Whole-Home Backup Planning',
      'EV Charging Integration',
      'Concierge Maintenance',
    ],
  },
];

export default function Residential() {
  const { resolveSiteMedia } = useSiteMedia();
  return (
    <Layout>
      <SEO
        title="Residential Solar Systems Jamaica"
        description="Cut your JPS bill with custom residential solar installations, LiFePO4 battery backup, and JPS net-billing setup built for Jamaican homes."
        canonicalPath="/residential"
        schema={buildServiceSchema(
          'Residential Solar Installation in Jamaica',
          'Turnkey residential solar panel and hybrid battery backup installations across Jamaica.',
          '/residential'
        )}
      />
      {/* 2. Feathered Split Hero (Matching Homepage Hero Design) */}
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
              src={RESIDENTIAL_HERO_IMAGE}
              alt="Solar rooftop above a Jamaican valley"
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
                Solar power
                <br />
                for <span className="text-[#785B32]">your home</span>
              </h1>
              <p className="text-[17px] sm:text-[18px] text-[#54524C] mt-3.5 mb-7 leading-[1.55]">
                Built for Jamaican homes.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-[15px] leading-[1.35] transition-colors whitespace-nowrap shadow-xs"
                >
                  <span>Request a Free Assessment</span>
                  <ChevronRight className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('residential-packages')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-[#B7A486] bg-[#EAE4D9] hover:bg-[#DFD7C8] text-[#232522] font-medium text-[15px] leading-[1.35] cursor-pointer transition-colors whitespace-nowrap shadow-xs"
                >
                  <LayoutGrid className="w-4 h-4 text-[#785B32]" aria-hidden="true" />
                  <span>Explore Packages</span>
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
              src={RESIDENTIAL_HERO_IMAGE}
              alt="Solar rooftop above a Jamaican valley"
              className="w-full h-full object-cover object-center block"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* 3. Residential Benefits (3-part row) */}
      <section className="py-12 lg:py-14 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-7 items-center">
            {/* Left intro column */}
            <div className="lg:col-span-3">
              <div className="w-9 h-[1.5px] bg-[#B7A486] mb-3" aria-hidden="true" />
              <h2 className="text-[28px] sm:text-[32px] font-semibold text-[#232522] leading-[1.15] tracking-tight mb-3">
                Built for the modern Jamaican home
              </h2>
              <p className="text-[15px] text-[#54524C] leading-[1.6]">
                Our residential systems are designed to handle high temperatures, coastal air, and the specific energy profiles of Caribbean families.
              </p>
            </div>

            {/* Middle 2x2 benefits grid with fine dividers */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 border-y border-[#D6CCB9] sm:border-y-0">
                {[
                  {
                    Icon: BillBoltIcon,
                    title: 'Bill Reduction',
                    text: 'Slash your monthly expenses immediately after installation.',
                    borderClass: 'sm:border-r sm:border-b border-[#D6CCB9]',
                  },
                  {
                    Icon: GridTowerBoltIcon,
                    title: 'Grid Independence',
                    text: 'Ignore outages and maintain normal life with backup power.',
                    borderClass: 'border-t sm:border-t-0 sm:border-b border-[#D6CCB9]',
                  },
                  {
                    Icon: PropertyChartIcon,
                    title: 'Property Value',
                    text: 'Solar homes sell faster and for premium prices in Jamaica.',
                    borderClass: 'border-t sm:border-t-0 sm:border-r border-[#D6CCB9]',
                  },
                  {
                    Icon: SustainabilityLeafIcon,
                    title: 'Sustainability',
                    text: "Reduce your family's carbon footprint and help Jamaica's green goals.",
                    borderClass: 'border-t sm:border-t-0 border-[#D6CCB9]',
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3.5 p-4 sm:p-5 ${item.borderClass}`}
                  >
                    <item.Icon className="w-10 h-10 text-[#232522] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[17px] text-[#232522] mb-1 leading-tight tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-[13.5px] text-[#54524C] leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right stacked landscape photos */}
            <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col gap-3.5">
              <div className="flex-1 aspect-[16/9] rounded-lg overflow-hidden border border-[#D6CCB9]">
                <img
                  src="https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FDeye%20inverter%20and%20breaker%20panel%20installation.png?alt=media&token=b68ff5a4-b2fb-488c-b8df-522340d4a3e3"
                  alt="Deye hybrid solar inverter and breaker panel installation"
                  className="w-full h-full object-cover object-center block"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-1 aspect-[16/9] rounded-lg overflow-hidden border border-[#D6CCB9]">
                <img
                  src={resolveSiteMedia('/assets/legacy/about-team.jpg')}
                  alt="Essential Solar certified technicians working on residential solar array"
                  className="w-full h-full object-cover object-center block"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Solar Packages (Limestone Band with Slanted Desktop Cards) */}
      <section
        id="residential-packages"
        className="py-12 lg:py-16 bg-[#EAE4D9] border-b border-[#D6CCB9]"
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                Solar Packages for Your Home
              </span>
            </div>
            <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.15] tracking-tight">
              Choose your solar package
            </h2>
            <p className="text-[16px] text-[#54524C] mt-2 leading-[1.6]">
              Every home is different. We offer flexible tiers to match your budget and energy needs.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-4 items-stretch">
            {RESIDENTIAL_PACKAGES.map((pkg) => {
              const IconComp = pkg.Icon;
              return (
                <div
                  key={pkg.name}
                  className={`res-pkg-slant rounded-xl lg:rounded-none px-7 py-8 lg:px-11 lg:py-9 flex flex-col justify-between h-full ${
                    pkg.featured
                      ? 'surface-dark bg-[#303A42] text-[#F7F4ED]'
                      : 'bg-[#F7F4ED] text-[#232522] border border-[#D6CCB9] lg:border-0'
                  }`}
                >
                  <div>
                    <div
                      className={`mb-4 flex justify-center ${
                        pkg.featured ? 'text-[#F7F4ED]' : 'text-[#232522]'
                      }`}
                    >
                      <IconComp className="w-20 h-14" />
                    </div>

                    <h3
                      className={`text-2xl font-semibold tracking-tight mb-1 ${
                        pkg.featured ? 'text-[#F7F4ED]' : 'text-[#232522]'
                      }`}
                    >
                      {pkg.name}
                    </h3>
                    <div
                      className={`font-bodoni font-semibold text-[21px] leading-snug mb-2.5 tabular-nums ${
                        pkg.featured ? 'text-[#D4C3A6]' : 'text-[#785B32]'
                      }`}
                    >
                      {pkg.price}
                    </div>
                    <p
                      className={`text-sm leading-relaxed mb-5 ${
                        pkg.featured ? 'text-[#F7F4ED]/80' : 'text-[#54524C]'
                      }`}
                    >
                      {pkg.desc}
                    </p>

                    <ul
                      className={`space-y-2.5 pt-4 mb-6 border-t ${
                        pkg.featured ? 'border-[#F7F4ED]/15' : 'border-[#D6CCB9]'
                      }`}
                    >
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5 text-sm">
                          <CheckCircle
                            className={`w-4 h-4 shrink-0 ${
                              pkg.featured ? 'text-[#B7A486]' : 'text-[#785B32]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 mt-auto">
                    <Link
                      to="/book"
                      className={`w-full py-3 rounded-md font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-colors ${
                        pkg.featured
                          ? 'bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522]'
                          : 'border border-[#232522] bg-transparent hover:bg-[#232522] text-[#232522] hover:text-[#F7F4ED]'
                      }`}
                    >
                      <span>Request Details</span>
                      {pkg.featured && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Residential Solar in Action */}
      <section className="py-12 lg:py-16 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-8">
            <div className="inline-flex items-center gap-2.5 mb-2">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                Real Homes, Real Results
              </span>
            </div>
            <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.15] tracking-tight">
              Residential solar in action
            </h2>
            <p className="text-[16px] text-[#54524C] mt-2 leading-[1.6]">
              See how Jamaican homeowners and Airbnbs reduce grid reliance and lower monthly electricity costs.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Two video cards (2/3 width) */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <YouTubeEmbed
                  videoId="njAT50kpsq0"
                  title="Solar PV System for Homes — Essential Solar Jamaica"
                />
                <h3 className="text-[18px] font-semibold text-[#232522] mt-3 mb-1 tracking-tight">
                  Solar PV System for Homes
                </h3>
                <p className="text-sm text-[#54524C] leading-relaxed">
                  Rooftop residential photovoltaic installation built for Jamaican roofs to lower JPS bills.
                </p>
              </div>

              <div>
                <YouTubeEmbed
                  videoId="SEWcUYAlvj4"
                  title="5-Bedroom Kingston Off-Grid Solar Case Study"
                />
                <h3 className="text-[18px] font-semibold text-[#232522] mt-3 mb-1 tracking-tight">
                  5-Bedroom home running 11+ A/C units off-grid
                </h3>
                <p className="text-sm text-[#54524C] leading-relaxed">
                  Full battery and inverter tour achieving $0 JMD utility bills while powering heavy A/C loads.
                </p>
              </div>
            </div>

            {/* Customer Testimonial column (1/3 width with fine Soft Brass divider) */}
            <div className="lg:col-span-4 lg:pl-7 lg:border-l lg:border-[#B7A486] pt-4 lg:pt-0 border-t border-[#D6CCB9] lg:border-t-0">
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="w-5 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                  Customer Testimonial
                </span>
              </div>

              <div className="flex items-start gap-3.5 mb-4">
                <ConsultationBubbleIcon className="w-9 h-9 text-[#232522] shrink-0" />
                <div>
                  <h3 className="text-xl font-semibold text-[#232522] leading-tight tracking-tight">
                    Customer testimonial
                  </h3>
                  <div className="flex items-center gap-1 mt-1 text-[#785B32]">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-[15px] text-[#232522] leading-[1.6] mb-3">
                &ldquo;Sir Anthony and the Essential Solar team kept clear communication throughout installation, then followed up consistently with system monitoring, testing, and fine-tuning.&rdquo;
              </p>
              <p className="text-[13px] font-medium text-[#54524C] mb-4">
                WW — Verified Homeowner · March 7, 2024
              </p>
              <Link
                to="/case-studies"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#785B32] underline underline-offset-4 hover:text-[#232522] transition-colors"
              >
                <span>View all case studies</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5b. Featured 1 kW Solar Box Home Flyer Banner */}
      <ResidentialSolarBoxBanner />

      {/* 6. Financing Banner (Diagonal Seam 35% top -> 30% bottom) */}
      <section className="surface-dark relative bg-[#232522] text-[#F7F4ED] overflow-hidden">
        {/* Desktop left angled solar photo */}
        <div className="hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:w-[35%] res-financing-photo-pane pointer-events-none select-none overflow-hidden">
          <img
            src={RESIDENTIAL_FINANCING_IMAGE}
            alt="Jamaican residential home with rooftop solar panel array"
            className="w-full h-full object-cover object-[46%_42%] block"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Mobile/tablet stacked photo */}
        <div className="lg:hidden w-full aspect-[16/7] overflow-hidden">
          <img
            src={RESIDENTIAL_FINANCING_IMAGE}
            alt="Jamaican residential home with rooftop solar panel array"
            className="w-full h-full object-cover object-[46%_42%] block"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 lg:py-12">
          <div className="lg:ml-[37%] lg:max-w-[60%]">
            <div className="border-l border-[#B7A486] pl-5">
              <h2 className="text-[28px] sm:text-[34px] font-semibold text-[#F7F4ED] leading-[1.15] tracking-tight mb-2">
                Financing for your solar investment
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#F7F4ED]/80 leading-[1.6] mb-5 max-w-xl">
                With 100% financing options, 0% interest plans, and max terms up to 84 months, you can go solar for $0 down with payments typically lower than your JPS bill.
              </p>
              <Link
                to="/financing"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[15px] transition-colors"
              >
                <span>View Financing Plans</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Google Reviews (Immediately Above Footer) */}
      <GoogleReviewsCarousel className="border-b-0" />
    </Layout>
  );
}
