import { Layout } from '../components/Layout';
import SEO from '../components/SEO';
import { buildLocalBusinessSchema } from '../lib/seoSchemas';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, LayoutGrid } from 'lucide-react';
import {
  QualityRibbonIcon,
  ExpertHardHatIcon,
  LocalMapPinIcon,
  RapidHeadsetIcon,
  CertificateAwardIcon,
  EndToEndCycleIcon,
} from '../components/SolarIcons';

const ABOUT_HERO_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FEssential%20Solar%20Team%20on%20Rooftop.png?alt=media&token=f3d5c14e-aaea-4a5e-8a90-7a1a694bb519';

const ABOUT_INTRO_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FBlue%20solar%20arrays%20on%20a%20white%20rooftop.png?alt=media&token=310d51c1-036a-42db-816a-dc9a892d681d';

const ABOUT_CLOSING_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FSolar%20expert%20above%20Jamaican%20rooftops.png?alt=media&token=8dcccfd1-e895-48fe-b14e-0d46de0a8fc1';

const WHY_ESSENTIAL_SOLAR = [
  {
    Icon: QualityRibbonIcon,
    title: 'Tier-1 Equipment',
    description:
      'We only source world-leading brands like Jinko, Victron, and Tesla to ensure your system lasts 25+ years.',
  },
  {
    Icon: ExpertHardHatIcon,
    title: 'In-House Engineers',
    description:
      "We don't use subcontractors. Every Essential Solar system is designed and installed by our certified team.",
  },
  {
    Icon: LocalMapPinIcon,
    title: 'Local Expertise',
    description:
      'We understand Jamaican roof types, weather patterns, and the specific JPS grid requirements better than anyone.',
  },
  {
    Icon: RapidHeadsetIcon,
    title: 'Rapid Support',
    description:
      'Our Kingston-based support team is always available to ensure your system is performing at its peak.',
  },
  {
    Icon: CertificateAwardIcon,
    title: 'Fully Certified',
    description:
      'Licensed by the Board of Examiners and certified for commercial & residential electrical work island-wide.',
  },
  {
    Icon: EndToEndCycleIcon,
    title: 'End-to-End Care',
    description:
      "From permit applications to JPS net billing setup, we handle the entire process so you don't have to.",
  },
];

export default function About() {
  return (
    <Layout>
      <SEO
        title="About Essential Solar Jamaica"
        description="Meet Essential Solar Jamaica — 15+ years of experience and 1,500+ solar installations delivered by our certified in-house Jamaican engineering team."
        canonicalPath="/about"
        schema={buildLocalBusinessSchema()}
      />

      {/* 1. Feathered Split Hero (Matching Home, Residential, Commercial, Battery & Financing Hero Design) */}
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
              src={ABOUT_HERO_IMAGE}
              alt="Essential Solar installation and engineering team on a rooftop solar array in Jamaica"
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
                Powering Jamaica&apos;s <span className="text-[#785B32]">bright future.</span>
              </h1>
              <p className="text-[17px] sm:text-[18px] text-[#54524C] mt-4 mb-7 leading-[1.55] max-w-[54ch]">
                Essential Solar provides affordable, reliable solar power systems for Jamaican homes and businesses—installed and supported by our trained in-house team.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-7">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-[15px] leading-[1.35] transition-colors whitespace-nowrap shadow-xs"
                >
                  <span>Book Free Assessment</span>
                  <ChevronRight className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
                </Link>
                <Link
                  to="/case-studies"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-[#B7A486] bg-[#EAE4D9] hover:bg-[#DFD7C8] text-[#232522] font-medium text-[15px] leading-[1.35] transition-colors whitespace-nowrap shadow-xs group"
                >
                  <LayoutGrid className="w-4 h-4 text-[#785B32]" aria-hidden="true" />
                  <span>View Our Projects</span>
                </Link>
              </div>

              {/* Approved Company Statistics */}
              <div className="grid grid-cols-2 gap-6 pt-5 border-t border-[#D6CCB9] max-w-xs">
                <div>
                  <div className="font-bodoni font-semibold text-4xl text-[#232522] leading-none tabular-nums">
                    15+
                  </div>
                  <div className="text-[11px] uppercase font-medium tracking-[0.10em] text-[#54524C] mt-1.5">
                    Years Experience
                  </div>
                </div>
                <div>
                  <div className="font-bodoni font-semibold text-4xl text-[#232522] leading-none tabular-nums">
                    1,500+
                  </div>
                  <div className="text-[11px] uppercase font-medium tracking-[0.10em] text-[#54524C] mt-1.5">
                    Installs
                  </div>
                </div>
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
              src={ABOUT_HERO_IMAGE}
              alt="Essential Solar installation and engineering team on a rooftop solar array in Jamaica"
              className="w-full h-full object-cover object-center block"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* 2. Company Introduction (Copy Left + Fine Divider + Installation Photo Right) */}
      <section className="py-14 lg:py-16 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy + Mission & Vision */}
            <div className="lg:col-span-6 lg:pr-8 lg:border-r lg:border-[#D6CCB9]">
              <div className="w-10 h-[1.5px] bg-[#B7A486] mb-3.5" aria-hidden="true" />
              <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.12] tracking-tight mb-4">
                About Essential Solar
              </h2>
              <p className="text-[16px] text-[#54524C] leading-[1.65] mb-5">
                Essential Solar provides affordable, reliable solar power systems in Jamaica. Our supplier relationships help us source quality equipment at competitive prices, while our trained in-house team handles installation and provides ongoing support after your system is in place.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-[#D6CCB9]">
                <div>
                  <h3 className="font-semibold text-[13px] text-[#785B32] uppercase tracking-[0.10em] mb-1.5">
                    Our Mission
                  </h3>
                  <p className="text-[14px] text-[#54524C] leading-[1.6]">
                    To eliminate energy anxiety for Jamaicans through high-performance solar systems and world-class customer service. We believe energy independence is a fundamental right.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-[13px] text-[#785B32] uppercase tracking-[0.10em] mb-1.5">
                    Our Vision
                  </h3>
                  <p className="text-[14px] text-[#54524C] leading-[1.6]">
                    To see every rooftop in Jamaica acting as a contributor to a sustainable, stable, and decentralized national energy grid.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Installation Photography */}
            <div className="lg:col-span-6">
              <div className="aspect-[16/10] rounded-lg overflow-hidden border border-[#D6CCB9]">
                <img
                  src={ABOUT_INTRO_IMAGE}
                  alt="Blue solar panel arrays installed on a white Jamaican rooftop"
                  className="w-full h-full object-cover object-center block"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Why Essential Solar (6-Item Slanted Grid) */}
      <section className="py-14 lg:py-16 bg-[#EAE4D9] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-11">
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                Why Essential Solar
              </span>
            </div>
            <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.12] tracking-tight">
              Why Essential Solar
            </h2>
            <p className="text-[16px] text-[#54524C] mt-2 leading-[1.6]">
              We don&apos;t just sell panels; we build long-term partnerships in energy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY_ESSENTIAL_SOLAR.map(({ Icon, title, description }) => (
              <div
                key={title}
                className="es-m4-panel-slant-3col rounded-lg lg:rounded-none bg-[#F7F4ED] border border-[#D6CCB9] lg:border-0 px-6 py-7 lg:px-10 lg:py-7 flex items-start gap-4"
              >
                <Icon className="w-12 h-12 text-[#232522] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-[19px] text-[#232522] leading-tight tracking-tight mb-1.5">
                    {title}
                  </h3>
                  <p className="text-[14px] text-[#54524C] leading-[1.55]">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Team Callout Banner (Left Photo Column + Angled Ink Charcoal Panel Right) */}
      <section className="surface-dark bg-[#232522] text-[#F7F4ED] overflow-hidden">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[280px] overflow-hidden">
            <img
              src={ABOUT_CLOSING_IMAGE}
              alt="Essential Solar expert above Jamaican rooftops with solar panels"
              className="w-full h-full lg:absolute lg:inset-0 object-cover object-[center_15%] block"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="lg:col-span-7 lg:-ml-12 relative z-10 bg-[#232522] clip-cta-navy px-6 sm:px-10 lg:px-16 py-10 lg:py-14 flex flex-col justify-center">
            <div className="border-l border-[#B7A486] pl-5">
              <h2 className="text-[28px] sm:text-[36px] font-semibold text-[#F7F4ED] leading-[1.14] tracking-tight mb-2.5">
                Meet the engineers powering Jamaica&apos;s rooftops.
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#F7F4ED]/80 leading-[1.6] mb-5 max-w-xl">
                Book a complimentary site assessment or visit our Kingston showroom to see Tier-1 inverters, batteries, and solar panels in person.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[15px] transition-colors whitespace-nowrap"
                >
                  <span>Book Free Assessment</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="es-btn-outline-light whitespace-nowrap"
                >
                  <span>Contact Our Team</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
