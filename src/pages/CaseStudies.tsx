import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { YouTubeEmbed } from '../components/YouTubeEmbed';
import { Link } from 'react-router-dom';
import { useSiteMedia } from '../context/SiteMediaContext';
import SEO from '../components/SEO';
import {
  ArrowRight,
  Star,
  MapPin,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  CheckCircle2,
  PlayCircle,
  Images,
} from 'lucide-react';

type CaseCategory = 'All' | 'Residential' | 'Commercial' | 'Villas & Airbnb';

interface VideoCaseStudy {
  id: string;
  category: Exclude<CaseCategory, 'All'>;
  location: string;
  headline: string;
  description: string;
  kpis: { value: string; label: string }[];
  videoId: string;
  videoTitle: string;
  ctaLabel: string;
  ctaTo: string;
}

interface GalleryProject {
  id: string;
  name: string;
  category: 'Residential' | 'Commercial' | 'Mobile';
  summary: string;
  photos: { src: string; alt: string }[];
  quote?: {
    author: string;
    date: string;
    text: string;
  };
}

const VIDEO_CASE_STUDIES: VideoCaseStudy[] = [
  {
    id: 'kingston-offgrid-airbnb',
    category: 'Villas & Airbnb',
    location: 'Kingston, Jamaica',
    headline: '5-Bedroom Kingston Airbnb Running Off-Grid With a $0 JPS Bill',
    description:
      'Tour this five-bedroom Kingston income property powered completely off-grid by Essential Solar—running over 11 air conditioning units, 3 electric water heaters, kitchen appliances, washers/dryers, and regularly charging 3 electric vehicles without utility bills.',
    kpis: [
      { value: '$0 JMD', label: 'Monthly JPS Bill' },
      { value: '11+ Units', label: 'Air Conditioning + 3 EVs' },
      { value: 'Off-Grid', label: '5-Bedroom Property' },
    ],
    videoId: 'SEWcUYAlvj4',
    videoTitle: 'This Kingston Jamaica Airbnb Makes Money With a $0 JPS Light Bill',
    ctaLabel: 'Request Villa / Airbnb Quote',
    ctaTo: '/book',
  },
  {
    id: 'commercial-1m-savings',
    category: 'Commercial',
    location: 'Jamaica · 3-Phase Commercial',
    headline: 'Commercial Solar Project Designed to Save ~J$1 Million Monthly',
    description:
      'Inside a commercial three-phase solar deployment structured around a ~J$20M investment that targets approximately J$1 million per month in electricity savings while protecting equipment during grid outages with battery storage.',
    kpis: [
      { value: '~J$1M/mo', label: 'Projected Bill Savings' },
      { value: '~J$20M', label: 'Project Scale Benchmark' },
      { value: '3-Phase', label: 'Commercial Supply' },
    ],
    videoId: 'wturM98k9JA',
    videoTitle: 'How Jamaican Businesses Can Save J$1 Million Every Month With Solar',
    ctaLabel: 'Explore Commercial Solar',
    ctaTo: '/commercial',
  },
  {
    id: 'airbnb-investment-tour',
    category: 'Villas & Airbnb',
    location: 'Jamaica · Short-Term Rental',
    headline: '$8.9M JMD Airbnb Solar Installation Built for 24/7 Guest Comfort',
    description:
      'A full walkthrough and investment breakdown showing how an $8.9M JMD Essential Solar installation keeps A/C and household amenities running seamlessly for guests—eliminating grid outage disruptions and protecting rental profitability.',
    kpis: [
      { value: '$8.9M', label: 'System Investment (JMD)' },
      { value: '24/7', label: 'Continuous A/C & Power' },
      { value: '5-Star', label: 'Guest Uptime Reliability' },
    ],
    videoId: 'V7-CwH6gb9w',
    videoTitle: 'Airbnb Solar Tour Jamaica — Is This Investment Worth It?',
    ctaLabel: 'Plan Rental Property Solar',
    ctaTo: '/book',
  },
  {
    id: 'both-villas-offgrid',
    category: 'Villas & Airbnb',
    location: 'Jamaica · Multi-Villa Estate',
    headline: 'Two Full Villas Powered Off-Grid Across Multiple Rooftops',
    description:
      'Part two of our multi-villa solar tour examining the expanded rooftop panel arrays, dedicated battery bank, and hybrid inverter room carrying the entire electrical load across both residences daily.',
    kpis: [
      { value: '2 Villas', label: 'Full Property Coverage' },
      { value: 'Multi-Roof', label: 'Expanded Solar Arrays' },
      { value: 'Off-Grid', label: 'Battery + Hybrid Stack' },
    ],
    videoId: 'SttEPFeGqmE',
    videoTitle: 'He Went Solar On Both Villas — Massive Solar System Tour Jamaica',
    ctaLabel: 'Book Estate Assessment',
    ctaTo: '/book',
  },
  {
    id: 'kingston-jps-reduction',
    category: 'Residential',
    location: 'Kingston, Jamaica',
    headline: 'Reducing Monthly JPS Electricity Bills for Kingston Homeowners',
    description:
      'See how an Essential Solar residential installation cuts daytime and evening JPS grid draw for a Kingston household through tailored solar panel sizing and energy storage.',
    kpis: [
      { value: 'Kingston', label: 'Residential Project' },
      { value: 'Hybrid PV', label: 'Grid & Storage Integration' },
      { value: 'Custom', label: 'Engineered for Roof' },
    ],
    videoId: 'dIHJNOqo_Zo',
    videoTitle: 'Reducing Your JPS Bill in Kingston with Essential Solar',
    ctaLabel: 'Explore Residential Solar',
    ctaTo: '/residential',
  },
  {
    id: 'commercial-pv-walkthrough',
    category: 'Commercial',
    location: 'Jamaica · Business Premises',
    headline: 'Solar PV System Overview for Small to Large Jamaican Businesses',
    description:
      'Discover how commercial roofs across retail, office, and industrial premises turn unused roof space into reliable clean electricity and lower daytime operating overhead.',
    kpis: [
      { value: 'Commercial', label: 'Small to Enterprise Scale' },
      { value: 'Peak Offset', label: 'Daytime Cooling & Loads' },
      { value: 'Turnkey', label: 'Design to Commissioning' },
    ],
    videoId: 'CJRtzsAyKok',
    videoTitle: 'Solar PV System for Business — Essential Solar Jamaica',
    ctaLabel: 'Request Business Quote',
    ctaTo: '/contact',
  },
];

const PAST_INSTALLATIONS: GalleryProject[] = [
  {
    id: 'mount-salus',
    name: 'Home in Mount Salus',
    category: 'Residential',
    summary:
      'Hillside residential rooftop photovoltaic array designed for high solar yield above Kingston.',
    photos: [
      { src: '/assets/legacy/mount-salus-1.jpg', alt: 'Hillside residence with solar panels installed in Mount Salus' },
      { src: '/assets/legacy/mount-salus-2.jpg', alt: 'Elevated rooftop solar array view in Mount Salus, St. Andrew' },
      { src: '/assets/legacy/mount-salus-3.png', alt: 'Completed residential solar system at Mount Salus home' },
    ],
  },
  {
    id: 'beverley-hills',
    name: 'Home in Beverley Hills',
    category: 'Residential',
    summary:
      'Multi-angle residential solar installation providing clean daily generation and backup readiness.',
    photos: [
      { src: '/assets/legacy/beverley-hills-1.jpg', alt: 'Solar PV installation at Beverley Hills residence' },
      { src: '/assets/legacy/beverley-hills-2.jpg', alt: 'Beverley Hills rooftop solar panels view 2' },
      { src: '/assets/legacy/beverley-hills-3.jpg', alt: 'Beverley Hills solar array mounting view 3' },
      { src: '/assets/legacy/beverley-hills-4.jpg', alt: 'Inverter and electrical equipment setup in Beverley Hills' },
      { src: '/assets/legacy/beverley-hills-5.jpg', alt: 'Completed Beverley Hills solar panel layout' },
      { src: '/assets/legacy/beverley-hills-6.jpg', alt: 'Final rooftop inspection at Beverley Hills home' },
    ],
  },
  {
    id: 'barbican',
    name: 'Home in Barbican',
    category: 'Residential',
    summary:
      'Residential solar integration helping a Kingston 6 family offset rising household utility costs.',
    photos: [
      { src: '/assets/legacy/barbican-1.jpg', alt: 'Solar panels installed on residential roof in Barbican' },
      { src: '/assets/legacy/barbican-2.jpg', alt: 'Completed solar hardware and array in Barbican, Kingston' },
    ],
  },
  {
    id: 'gwest',
    name: 'Retail Store at G-West',
    category: 'Commercial',
    summary:
      'Commercial retail solar installation in Montego Bay offsetting daytime lighting and air conditioning loads.',
    photos: [
      { src: '/assets/legacy/gwest-1.jpg', alt: 'Essential Solar technician completing retail roof installation at G-West, Montego Bay' },
      { src: '/assets/legacy/gwest-2.jpg', alt: 'Completed commercial solar panel rows at G-West retail centre' },
    ],
  },
  {
    id: 'portmore',
    name: 'Retail Store in Portmore',
    category: 'Commercial',
    summary:
      'Commercial rooftop PV deployment engineered for retail energy savings in St. Catherine.',
    photos: [
      { src: '/assets/legacy/portmore-1.jpg', alt: 'Retail store rooftop solar system installed in Portmore' },
      { src: '/assets/legacy/portmore-2.jpg', alt: 'Commercial array wiring and mounting in Portmore, St. Catherine' },
    ],
  },
  {
    id: 'cherry-gardens',
    name: 'Home in Cherry Gardens',
    category: 'Residential',
    summary:
      'Custom home solar installation in Cherry Gardens engineered for seamless whole-home integration.',
    photos: [
      { src: '/assets/legacy/cherry-gardens-1.jpg', alt: 'Cherry Gardens residence solar array installation view 1' },
      { src: '/assets/legacy/cherry-gardens-2.jpg', alt: 'Cherry Gardens residence solar installation view 2' },
      { src: '/assets/legacy/cherry-gardens-3.jpg', alt: 'Cherry Gardens rooftop panel orientation view 3' },
      { src: '/assets/legacy/cherry-gardens-4.jpg', alt: 'Cherry Gardens completed solar setup view 4' },
    ],
  },
  {
    id: 'mobile-unit',
    name: 'Mobile Unit (Eyeland Eyewear)',
    category: 'Mobile',
    summary:
      'Custom rooftop mobile solar power unit engineered to run optical exam equipment cleanly on the road without noisy generators or extension cords.',
    photos: [
      { src: '/assets/legacy/mobile-unit-1.jpg', alt: 'Eyeland Eyewear mobile optical unit powered by rooftop Essential Solar panels' },
      { src: '/assets/legacy/mobile-unit-2.jpg', alt: 'Close-up of mobile truck rooftop solar array installation' },
    ],
    quote: {
      author: 'Eyeland E.',
      date: 'July 8, 2021',
      text: 'Consistently powers the mobile unit without relying on fuel generators or extension cords, backed by quick team support whenever needed.',
    },
  },
];

export default function CaseStudies() {
  const { resolveSiteMedia } = useSiteMedia();
  const [selectedCategory, setSelectedCategory] = useState<CaseCategory>('All');
  const [expandedGalleries, setExpandedGalleries] = useState<Record<string, boolean>>({});
  const [lightboxState, setLightboxState] = useState<{
    photos: { src: string; alt: string }[];
    index: number;
    projectName: string;
  } | null>(null);

  const filteredVideos =
    selectedCategory === 'All'
      ? VIDEO_CASE_STUDIES
      : VIDEO_CASE_STUDIES.filter((cs) => cs.category === selectedCategory);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!lightboxState) return;
      if (e.key === 'Escape') setLightboxState(null);
      if (e.key === 'ArrowRight') {
        setLightboxState((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.photos.length } : null
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxState((prev) =>
          prev
            ? { ...prev, index: (prev.index - 1 + prev.photos.length) % prev.photos.length }
            : null
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxState]);

  return (
    <Layout>
      <SEO
        title="Solar Case Studies & Past Installations Jamaica"
        description="Watch video tours and explore photo galleries of real residential, commercial, and Airbnb off-grid solar installations completed by Essential Solar across Jamaica."
        canonicalPath="/case-studies"
      />
      {/* Editorial Header */}
      <section className="pt-28 pb-16 md:pt-32 md:pb-20 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#785B32]">
                Case Studies &amp; Past Installations
              </span>
            </div>
            <h1 className="font-semibold text-4xl sm:text-5xl text-[#232522] tracking-[-0.025em] leading-[1.08] mb-5">
              Real Essential Solar projects across Jamaica
            </h1>
            <p className="text-base sm:text-lg text-[#54524C] leading-relaxed">
              Explore full video walkthroughs with system metrics alongside photo galleries from
              completed homes, retail stores, villas, and mobile units.
            </p>
          </div>

          {/* Quick Nav & Category Filters */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-9">
            {(['All', 'Residential', 'Commercial', 'Villas & Airbnb'] as CaseCategory[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-5 py-2.5 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#232522] text-[#F7F4ED] border border-[#232522]'
                      : 'bg-[#EAE4D9] border border-[#D6CCB9] text-[#232522] hover:border-[#232522]'
                  }`}
                >
                  {cat === 'All' ? 'All Video Case Studies' : cat}
                </button>
              )
            )}
            <a
              href="#past-installations"
              className="px-5 py-2.5 rounded-md text-xs sm:text-sm font-semibold bg-[#785B32] hover:bg-[#5E4726] text-[#F7F4ED] transition-colors inline-flex items-center gap-1.5"
            >
              <Images className="w-4 h-4 text-[#F7F4ED]" />
              <span>Photo Galleries (7)</span>
            </a>
          </div>
        </div>
      </section>

      {/* Video Case Studies */}
      <section className="py-16 md:py-20 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {filteredVideos.map((cs, index) => (
            <article
              key={cs.id}
              className="bg-[#EAE4D9] rounded-lg border border-[#D6CCB9] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
            >
              {/* Text + KPIs */}
              <div className={`lg:col-span-6 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div className="flex flex-wrap items-center gap-3 mb-3.5">
                  <span className="px-3 py-1 rounded bg-[#232522] text-[#D4C3A6] text-[11px] font-medium uppercase tracking-[0.08em]">
                    {cs.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#54524C]">
                    <MapPin className="w-3.5 h-3.5 text-[#785B32]" />
                    {cs.location}
                  </span>
                </div>

                <h2 className="font-semibold text-2xl sm:text-[28px] text-[#232522] tracking-[-0.02em] leading-[1.18] mb-3">
                  {cs.headline}
                </h2>
                <p className="text-sm md:text-base text-[#54524C] leading-relaxed mb-6">
                  {cs.description}
                </p>

                {/* KPI Strip */}
                <div className="grid grid-cols-3 gap-4 py-4 px-4 mb-6 bg-[#F7F4ED] rounded-md border border-[#D6CCB9]">
                  {cs.kpis.map((kpi) => (
                    <div key={kpi.label}>
                      <div className="font-bodoni font-semibold text-lg sm:text-2xl text-[#232522] leading-tight tabular-nums">
                        {kpi.value}
                      </div>
                      <div className="text-[10px] sm:text-[11px] uppercase font-medium tracking-[0.08em] text-[#54524C] mt-1">
                        {kpi.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-5">
                  <Link
                    to={cs.ctaTo}
                    className="es-btn-primary px-5 py-3 rounded-md text-sm inline-flex items-center gap-2"
                  >
                    <span>{cs.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href={`https://www.youtube.com/watch?v=${cs.videoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#785B32] underline underline-offset-4 hover:text-[#232522] transition-colors"
                  >
                    <PlayCircle className="w-4 h-4 text-[#785B32]" />
                    <span>Watch on YouTube</span>
                  </a>
                </div>
              </div>

              {/* Embedded 16:9 YouTube Player */}
              <div className={`lg:col-span-6 ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                <YouTubeEmbed videoId={cs.videoId} title={cs.videoTitle} />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Past Installations Photo Galleries */}
      <section
        id="past-installations"
        className="py-20 md:py-24 bg-[#EAE4D9] border-b border-[#D6CCB9]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#785B32]">
                Project Archive
              </span>
            </div>
            <h2 className="font-semibold text-3xl sm:text-4xl text-[#232522] tracking-[-0.02em] mb-3">
              Past installations gallery
            </h2>
            <p className="text-base text-[#54524C] leading-relaxed">
              Explore Essential Solar installations at homes, retail stores, and a mobile unit in
              Jamaica. Select any photo to inspect it full-screen.
            </p>
          </div>

          <div className="space-y-8">
            {PAST_INSTALLATIONS.map((project) => {
              const isExpanded = Boolean(expandedGalleries[project.id]);
              const visiblePhotos =
                project.photos.length > 3 && !isExpanded
                  ? project.photos.slice(0, 3)
                  : project.photos;

              return (
                <div
                  key={project.id}
                  className="bg-[#F7F4ED] rounded-lg border border-[#D6CCB9] p-6 md:p-8"
                >
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-6 border-b border-[#D6CCB9]">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded bg-[#EAE4D9] border border-[#D6CCB9] text-[#785B32] text-[10px] font-medium uppercase tracking-[0.10em] mb-2">
                        {project.category}
                      </span>
                      <h3 className="font-semibold text-xl md:text-2xl text-[#232522] tracking-[-0.015em]">
                        {project.name}
                      </h3>
                      <p className="text-sm text-[#54524C] mt-1 max-w-2xl">{project.summary}</p>
                    </div>
                    <div className="text-xs font-medium text-[#54524C] shrink-0">
                      {project.photos.length} installation{' '}
                      {project.photos.length === 1 ? 'photo' : 'photos'}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visiblePhotos.map((photo, idx) => (
                      <button
                        key={photo.src}
                        type="button"
                        onClick={() =>
                          setLightboxState({
                            photos: project.photos,
                            index: idx,
                            projectName: project.name,
                          })
                        }
                        className="group relative aspect-[4/3] rounded-md overflow-hidden border border-[#D6CCB9] bg-[#EAE4D9] cursor-pointer"
                      >
                        <img
                          src={resolveSiteMedia(photo.src)}
                          alt={photo.alt}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-[#232522]/0 group-hover:bg-[#232522]/25 transition-colors flex items-end justify-end p-3">
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-[#F7F4ED] text-[#232522] p-2 rounded-md shadow-sm">
                            <Maximize2 className="w-4 h-4" />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {project.photos.length > 3 && (
                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedGalleries((prev) => ({
                            ...prev,
                            [project.id]: !prev[project.id],
                          }))
                        }
                        className="es-btn-secondary px-5 py-2 rounded-md text-xs cursor-pointer"
                      >
                        {isExpanded
                          ? 'Show fewer photos'
                          : `Show all ${project.photos.length} photos`}
                      </button>
                    </div>
                  )}

                  {project.quote && (
                    <div className="mt-6 pt-5 border-t border-[#D6CCB9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#EAE4D9] p-4 rounded-md border">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className="w-3.5 h-3.5 fill-[#785B32] text-[#785B32]"
                            />
                          ))}
                          <span className="text-xs font-semibold text-[#232522] ml-1">
                            {project.quote.author}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#54524C]">
                            <CheckCircle2 className="w-3 h-3 text-[#785B32]" /> Verified Reviewer ·{' '}
                            {project.quote.date}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#232522] leading-relaxed">
                          &ldquo;{project.quote.text}&rdquo;
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Verified Customer Reviews & Channel CTA */}
      <section className="surface-dark py-20 bg-[#232522] text-[#F7F4ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
            {[
              {
                author: 'WW',
                meta: 'Verified Reviewer · March 7, 2024',
                text: 'Praised Sir Anthony and the installation team for clear communication during installation and dependable follow-up monitoring, testing, and adjustments.',
              },
              {
                author: 'Eyeland E.',
                meta: 'Verified Reviewer · July 8, 2021',
                text: 'Reported consistent solar power for their mobile unit without relying on fuel generators or extension cords, supported by fast team assistance.',
              },
              {
                author: 'Kerean J.',
                meta: 'Verified Reviewer · June 30, 2024',
                text: 'Highlighted commercial solar as cost-efficient and a practical renewable energy source for business operations.',
              },
            ].map((review) => (
              <div
                key={review.author}
                className="p-7 rounded-lg bg-[#303A42] border border-[#F7F4ED]/12 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-3.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-4 h-4 fill-[#B7A486] text-[#B7A486]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#F7F4ED]/85 leading-relaxed mb-5">{review.text}</p>
                </div>
                <div className="pt-4 border-t border-[#F7F4ED]/15">
                  <div className="font-semibold text-base text-[#D4C3A6]">
                    {review.author}
                  </div>
                  <div className="text-[11px] text-[#F7F4ED]/70">{review.meta}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-10 border-t border-[#F7F4ED]/15">
            <div>
              <h2 className="font-semibold text-2xl sm:text-3xl text-[#F7F4ED] tracking-[-0.02em] mb-1.5">
                Want to see more solar tours &amp; client stories?
              </h2>
              <p className="text-sm sm:text-base text-[#F7F4ED]/80">
                Watch full system walkthroughs on our YouTube channel or book a free property
                assessment.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href="https://www.youtube.com/channel/UC1JxMweQxmNquKt4k2o-Qew"
                target="_blank"
                rel="noopener noreferrer"
                className="es-btn-outline-light px-6 py-3.5 rounded-md text-sm"
              >
                Visit YouTube Channel
              </a>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-sm transition-colors"
              >
                <span>Book Free Assessment</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxState && (
        <div
          className="surface-dark fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxState(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-[#232522] rounded-lg overflow-hidden border border-[#F7F4ED]/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#F7F4ED]/15 text-[#F7F4ED]">
              <div className="text-sm font-semibold">
                {lightboxState.projectName} ({lightboxState.index + 1} /{' '}
                {lightboxState.photos.length})
              </div>
              <button
                type="button"
                onClick={() => setLightboxState(null)}
                aria-label="Close photo preview"
                className="p-1.5 rounded-md hover:bg-[#F7F4ED]/10 text-[#F7F4ED] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={resolveSiteMedia(lightboxState.photos[lightboxState.index].src)}
                alt={lightboxState.photos[lightboxState.index].alt}
                className="max-h-[75vh] w-auto object-contain"
                referrerPolicy="no-referrer"
              />
              {lightboxState.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightboxState((prev) =>
                        prev
                          ? {
                              ...prev,
                              index: (prev.index - 1 + prev.photos.length) % prev.photos.length,
                            }
                          : null
                      )
                    }
                    className="absolute left-3 p-2.5 rounded-full bg-[#F7F4ED] text-[#232522] hover:bg-[#EAE4D9] cursor-pointer shadow-md"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setLightboxState((prev) =>
                        prev ? { ...prev, index: (prev.index + 1) % prev.photos.length } : null
                      )
                    }
                    className="absolute right-3 p-2.5 rounded-full bg-[#F7F4ED] text-[#232522] hover:bg-[#EAE4D9] cursor-pointer shadow-md"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
