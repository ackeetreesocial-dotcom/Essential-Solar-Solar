import { Layout } from '../components/Layout';
import { Calendar, ArrowRight, ChevronRight, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteMedia } from '../context/SiteMediaContext';
import SEO from '../components/SEO';
import { buildServiceSchema } from '../lib/seoSchemas';
import {
  ResidentialSolarIcon,
  CommercialSolarIcon,
  MonitoringPulseIcon,
  ServiceToolsIcon,
  ConsultationBubbleIcon,
  SystemDesignIcon,
  ExpertHardHatIcon,
} from '../components/SolarIcons';

const services = [
  {
    Icon: ExpertHardHatIcon,
    badge: 'Turnkey Engineering',
    title: 'Solar Installation',
    description:
      'Speak with our team about installing a solar power system for your property. Our trained in-house crew designs and installs residential, commercial, and off-grid PV + battery setups built for Jamaican conditions.',
    highlights: [
      'Custom rooftop & carport mounting for local wind loads',
      'Hybrid inverter and LiFePO4 battery integration',
      'JPS net-billing readiness & system commissioning',
    ],
    image: '/assets/legacy/about-team.jpg',
    imageAlt: 'Essential Solar certified installation team on a rooftop solar array in Jamaica',
    ctaText: 'Book Site Assessment',
    ctaTo: '/book',
  },
  {
    Icon: CommercialSolarIcon,
    badge: 'Direct Equipment Supply',
    title: 'Solar Products Retail',
    description:
      'Explore quality equipment for your solar setup—including portable solar boxes, hybrid split-phase starter systems, and solar street lights—and contact us about availability and delivery across all 14 parishes.',
    highlights: [
      'Sourced competitively through trusted manufacturer partners',
      'Solar energy storage systems, hybrid kits & street lighting',
      'Kingston HQ pickup or islandwide delivery coordination',
    ],
    image: '/assets/legacy/gwest-1.jpg',
    imageAlt: 'Installed solar panels overlooking Montego Bay commercial corridor',
    ctaText: 'Browse Solar Catalog',
    ctaTo: '/shop',
  },
  {
    Icon: MonitoringPulseIcon,
    badge: 'Inspection & Care',
    title: 'System Diagnostics',
    description:
      'Get in touch if you need help checking how your existing solar system is performing. We inspect generation output, battery health, inverter alerts, and wiring integrity to keep your power reliable.',
    highlights: [
      'Full array voltage, string & inverter fault diagnostics',
      'Battery bank capacity & charge-cycle evaluation',
      'Upgrade & expansion assessments for growing energy loads',
    ],
    image: '/assets/legacy/mount-salus-1.jpg',
    imageAlt: 'Residential rooftop solar system inspection in Mount Salus, Jamaica',
    ctaText: 'Request Diagnostics',
    ctaTo: '/contact',
  },
];

export default function Services() {
  const { resolveSiteMedia } = useSiteMedia();
  const teamHeroImg = resolveSiteMedia('/assets/legacy/about-team.jpg');
  return (
    <Layout>
      <SEO
        title="Solar Installation, Equipment Supply & Diagnostics"
        description="End-to-end solar engineering services in Jamaica: certified rooftop installation, direct equipment retail, and ongoing solar system diagnostics."
        canonicalPath="/services"
        schema={buildServiceSchema(
          'Solar Installation & Diagnostics Services Jamaica',
          'Certified in-house solar installation, equipment supply, and system diagnostics across all 14 parishes in Jamaica.',
          '/services'
        )}
      />
      {/* 1. Split Diagonal Hero */}
      <section className="relative bg-[#F7F4ED] pt-[88px] sm:pt-[98px] md:pt-[108px] border-b border-[#D6CCB9] overflow-hidden">
        <div className="relative lg:min-h-[470px] xl:min-h-[520px] flex flex-col lg:flex-row lg:items-center">
          <div className="hidden lg:block lg:absolute lg:inset-0 res-hero-photo pointer-events-none select-none">
            <img
              src={teamHeroImg}
              alt="Essential Solar installation team working in Jamaica"
              className="w-full h-full object-cover object-center block"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 lg:py-16">
            <div className="max-w-xl lg:max-w-[40%]">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="w-8 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                  Our Services
                </span>
              </div>
              <h1 className="text-[40px] sm:text-5xl xl:text-[58px] font-semibold text-[#232522] leading-[1.06] tracking-tight">
                End-to-end solar services in Jamaica
              </h1>
              <p className="text-[17px] sm:text-[18px] text-[#54524C] mt-4 mb-7 leading-[1.55] max-w-[60ch]">
                From engineered rooftop installations and equipment supply to ongoing performance diagnostics, our trained team supports every stage of your solar investment.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-[15px] leading-[1.35] transition-colors whitespace-nowrap shadow-xs"
                >
                  <span>Book a Free Site Visit</span>
                  <ChevronRight className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
                </Link>
                <Link
                  to="/case-studies"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-[#B7A486] bg-[#EAE4D9] hover:bg-[#DFD7C8] text-[#232522] font-medium text-[15px] leading-[1.35] transition-colors whitespace-nowrap"
                >
                  <span>View Past Installations</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:hidden w-full aspect-video border-t border-[#D6CCB9]">
            <img
              src={teamHeroImg}
              alt="Essential Solar installation team working in Jamaica"
              className="w-full h-full object-cover object-center block"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* 2. Capabilities Band (Full-Width Ink Charcoal Strip matching Home) */}
      <section className="surface-dark py-8 bg-[#232522] text-[#F7F4ED] border-b border-[#F7F4ED]/10">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#F7F4ED]/15">
            {[
              { Icon: ConsultationBubbleIcon, title: 'Free Site Assessments', text: 'Roof, shading, and load profile audits.' },
              { Icon: SystemDesignIcon, title: 'Custom Engineering', text: 'Sized for Jamaican wind loads & JPS rules.' },
              { Icon: ResidentialSolarIcon, title: 'In-House Installation', text: 'Zero subcontractors — trained local crew.' },
              { Icon: ServiceToolsIcon, title: 'Diagnostics & Care', text: 'Preventative maintenance & fault repairs.' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3.5 lg:px-5 first:lg:pl-0 last:lg:pr-0">
                <item.Icon className="w-9 h-9 text-[#F7F4ED] shrink-0" />
                <div>
                  <div className="font-semibold text-[#F7F4ED] text-[15px] leading-tight">
                    {item.title}
                  </div>
                  <p className="text-[#F7F4ED]/72 text-[13px] mt-0.5 leading-snug">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Core Three Services (Alternating Angled Split Panels) */}
      <section className="py-12 lg:py-16 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-10">
            <div className="inline-flex items-center gap-2.5 mb-2">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                What We Do
              </span>
            </div>
            <h2 className="text-[30px] sm:text-[40px] font-semibold text-[#232522] leading-[1.15] tracking-tight">
              Built around long-term reliability
            </h2>
            <p className="text-[16px] text-[#54524C] mt-2 leading-[1.6]">
              Clear service scopes delivered by our Kingston-based installation and technical support team.
            </p>
          </div>

          <div className="space-y-8">
            {services.map((service, index) => {
              const isReversed = index % 2 === 1;
              return (
                <article
                  key={service.title}
                  className="bg-[#EAE4D9] rounded-lg border border-[#D6CCB9] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
                >
                  <div
                    className={`lg:col-span-5 relative min-h-[260px] lg:min-h-[360px] bg-[#F7F4ED] ${
                      isReversed ? 'lg:order-2' : ''
                    }`}
                  >
                    <img
                      src={resolveSiteMedia(service.image)}
                      alt={service.imageAlt}
                      className={`w-full h-full object-cover block ${
                        isReversed ? 'lg:es-split-photo-right' : 'lg:es-split-photo-left'
                      }`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
                    <div className="inline-flex items-center gap-3 mb-3">
                      <service.Icon className="w-9 h-9 text-[#232522] shrink-0" />
                      <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#785B32]">
                        {service.badge}
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-[28px] font-semibold text-[#232522] mb-3 leading-tight tracking-tight">
                      {service.title}
                    </h3>
                    <p className="text-[#54524C] text-[15px] sm:text-[16px] leading-[1.6] mb-6 max-w-[62ch]">
                      {service.description}
                    </p>

                    <ul className="space-y-2.5 mb-7 pt-5 border-t border-[#D6CCB9]">
                      {service.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-[15px] text-[#232522]">
                          <CheckCircle className="w-4 h-4 text-[#785B32] shrink-0 mt-1" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div>
                      <Link
                        to={service.ctaTo}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-[15px] transition-colors"
                      >
                        <span>{service.ctaText}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Free 1-Hour Site Visit Diagonal Banner */}
      <section className="surface-dark relative bg-[#232522] text-[#F7F4ED] overflow-hidden">
        <div className="hidden lg:block lg:absolute lg:inset-0 res-financing-photo pointer-events-none select-none">
          <img
            src={resolveSiteMedia('/assets/legacy/mount-salus-1.jpg')}
            alt="Rooftop solar system inspection in Mount Salus, Jamaica"
            className="w-full h-full object-cover object-center block"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-14">
          <div className="lg:ml-[37%] lg:max-w-[60%]">
            <div className="border-l border-[#B7A486] pl-5">
              <div className="inline-flex items-center gap-2 text-[#D4C3A6] text-[12px] font-medium uppercase tracking-[0.10em] mb-2">
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Online Appointment · 1 Hour · Free</span>
              </div>
              <h2 className="text-[28px] sm:text-[36px] font-semibold text-[#F7F4ED] leading-[1.15] tracking-tight mb-2.5">
                Book a free site visit
              </h2>
              <p className="text-[#F7F4ED]/80 text-[15px] sm:text-[16px] leading-[1.6] mb-6 max-w-xl">
                Schedule a one-hour visit to discuss your property, review roof and electrical capacity, and receive an itemized estimate for your solar system.
              </p>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[15px] transition-colors"
              >
                <span>Schedule Site Visit</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
