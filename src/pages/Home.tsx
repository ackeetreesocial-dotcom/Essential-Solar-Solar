import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { Layout } from '../components/Layout';
import { SolarCalculator } from '../components/Calculator';
import { YouTubeEmbed } from '../components/YouTubeEmbed';
import { HomeProductShowcase } from '../components/HomeProductShowcase';
import { HomeSolarBoxFeature } from '../components/HomeSolarBoxFeature';
import { GoogleReviewsCarousel } from '../components/GoogleReviewsCarousel';
import {
  ResidentialSolarIcon,
  CommercialSolarIcon,
  BatteryBoltIcon,
  FinancingCoinIcon,
  InsuranceShieldIcon,
  MonitoringPulseIcon,
  ServiceToolsIcon,
  ConsultationBubbleIcon,
  SystemDesignIcon,
  ExpertHardHatIcon,
  ActivationPowerIcon,
} from '../components/SolarIcons';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import {
  Users,
  ShieldCheck,
  Zap,
  TrendingDown,
  Calculator,
  Mail,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  ShoppingBag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteMedia } from '../context/SiteMediaContext';
import SEO from '../components/SEO';
import { buildLocalBusinessSchema, buildWebSiteSchema } from '../lib/seoSchemas';
import { isValidEmail, validateFormOnServer } from '../lib/formValidation';

const CALCULATOR_SOLAR_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FSolar%20panels%20under%20blue%20sky.png?alt=media&token=35156511-810c-4a12-beab-478e9f7042aa';
const CLOSING_CTA_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FTropical%20Solar%20Array%20and%20Pool.png?alt=media&token=15d35514-cc1b-4072-84e2-70ba626cb0e8';

const VERIFIED_TESTIMONIALS = [
  {
    name: 'WW',
    meta: 'Verified Reviewer · Mar 2024',
    quote:
      'Sir Anthony and the Essential Solar team delivered clear communication throughout installation, along with follow-up monitoring and testing.',
  },
  {
    name: 'Eyeland E.',
    meta: 'Verified Reviewer · Mobile Unit',
    quote:
      'Solar consistently powered our mobile unit without relying on noisy generators or extension cords, backed by quick technical support.',
  },
  {
    name: 'Kerean J.',
    meta: 'Verified Reviewer · Commercial',
    quote:
      'Cost-efficient and a practical renewable energy source—Essential Solar helped make clean power work smoothly for our commercial operations.',
  },
];

export default function Home() {
  const { resolveSiteMedia } = useSiteMedia();
  const coastalHeroImage = resolveSiteMedia('home_hero');
  const [subEmail, setSubEmail] = useState('');
  const [subSaving, setSubSaving] = useState(false);
  const [subDone, setSubDone] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);
  const [reviewStartIndex, setReviewStartIndex] = useState(0);

  const visibleTestimonials = [
    VERIFIED_TESTIMONIALS[reviewStartIndex % VERIFIED_TESTIMONIALS.length],
    VERIFIED_TESTIMONIALS[(reviewStartIndex + 1) % VERIFIED_TESTIMONIALS.length],
  ];

  const handlePrevReview = () => {
    setReviewStartIndex(
      (prev) => (prev - 1 + VERIFIED_TESTIMONIALS.length) % VERIFIED_TESTIMONIALS.length
    );
  };

  const handleNextReview = () => {
    setReviewStartIndex((prev) => (prev + 1) % VERIFIED_TESTIMONIALS.length);
  };

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    setSubError(null);
    const trimmed = subEmail.trim();
    if (!isValidEmail(trimmed)) {
      setSubError('Please enter a valid email address (e.g. name@example.com).');
      return;
    }

    setSubSaving(true);
    try {
      const validation = await validateFormOnServer({
        name: 'Newsletter Subscriber',
        email: trimmed,
      });
      if (!validation.valid) {
        setSubError(validation.errors.email || validation.errors.form || 'Please enter a valid email address.');
        return;
      }

      const id = `lead_news_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      await setDoc(doc(db, 'leads', id), {
        id,
        name: 'Newsletter Subscriber',
        email: validation.sanitized?.email || trimmed.slice(0, 200),
        phone: '',
        propertyType: 'Newsletter Updates',
        message: 'Subscribed to Essential Solar updates via homepage.',
        source: 'newsletter',
        stage: 'new',
        createdAt: new Date().toISOString(),
        notes: '',
      });
      setSubDone(true);
      setSubEmail('');
    } catch (err) {
      console.error('Newsletter signup failed:', err);
      setSubError('Unable to subscribe right now. Please try again in a moment.');
    } finally {
      setSubSaving(false);
    }
  };

  return (
    <Layout>
      <SEO
        title="Essential Solar Jamaica | Solar Energy Systems & Equipment"
        description="Save up to 99% on your JPS bill with turnkey residential and commercial solar installations, LiFePO4 battery backup, and solar equipment across Jamaica."
        canonicalPath="/"
        schema={[buildLocalBusinessSchema(), buildWebSiteSchema()]}
      />
      {/* Hero Section: Full-Width Warm Ivory Left Feathered Into Coastal Solar Villa Photo */}
      <section className="relative bg-[#F7F4ED] pt-[84px] sm:pt-[96px] md:pt-[104px] border-b border-[#D6CCB9] overflow-hidden">
        <div className="relative lg:min-h-[540px] xl:min-h-[600px] flex flex-col lg:flex-row lg:items-center">
          {/* Desktop Right Coastal Solar Villa Photo with Soft Left Feather */}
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
              src={coastalHeroImage}
              alt="Coastal Jamaican solar villa with rooftop panels overlooking the sea at sunset"
              className="w-full h-full object-cover object-center block"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Left Copy & CTAs */}
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-7 lg:py-16">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="max-w-2xl lg:max-w-[680px] xl:max-w-[780px]"
            >
              <h1 className="text-[#232522]">
                <span className="flex items-baseline flex-wrap gap-x-2.5 sm:gap-x-4 lg:gap-x-5">
                  <span className="font-sans font-normal uppercase text-[2.15rem] sm:text-[3.4rem] lg:text-[4.1rem] xl:text-[4.85rem] tracking-[0.04em] leading-none">
                    SAVE UP TO
                  </span>
                  <span className="font-sans font-bold text-[3.5rem] sm:text-[5rem] lg:text-[6rem] xl:text-[6.5rem] leading-[0.92] tracking-[-0.03em] text-[#232522] tabular-nums">
                    99<span className="font-semibold text-[0.76em] ml-0.5">%</span>
                  </span>
                </span>
                <span className="block mt-2.5 sm:mt-3 font-sans font-normal uppercase text-[1.2rem] sm:text-[2rem] lg:text-[2.5rem] xl:text-[3rem] tracking-[0.16em] sm:tracking-[0.2em] lg:tracking-[0.22em] leading-tight text-[#232522]">
                  OF YOUR JPS BILL
                </span>
              </h1>

              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-[15px] leading-[1.35] transition-colors w-full sm:w-auto whitespace-nowrap shadow-xs"
                >
                  <span>Request Free Assessment</span>
                  <ChevronRight className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md border border-[#B7A486] bg-[#EAE4D9] hover:bg-[#DFD7C8] text-[#232522] font-medium text-[15px] leading-[1.35] cursor-pointer transition-colors w-full sm:w-auto whitespace-nowrap shadow-xs group"
                >
                  <Calculator className="w-4 h-4 text-[#785B32]" aria-hidden="true" />
                  <span>Savings Calculator</span>
                </button>
              </div>
            </motion.div>
          </div>

          {/* Mobile & Tablet Coastal Villa Photo */}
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
              src={coastalHeroImage}
              alt="Coastal Jamaican solar villa with rooftop panels overlooking the sea at sunset"
              className="w-full h-full object-cover object-center block"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* 1. Proof Strip */}
      <section className="relative bg-[#EAE4D9] border-b border-[#D6CCB9] py-4 md:py-5 overflow-hidden">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-[#D6CCB9]">
            {[
              {
                title: '1,500+ Happy Customers',
                subtitle: 'Homes & businesses islandwide',
                icon: Users,
              },
              {
                title: 'Certified In-House Team',
                subtitle: 'Tier-1 equipment, expert installation',
                icon: ShieldCheck,
              },
              {
                title: 'Local Kingston Support',
                subtitle: 'Reliable backup & ongoing service',
                icon: Zap,
              },
              {
                title: 'Up to 99% Energy Savings',
                subtitle: 'Lower your monthly JPS bill',
                icon: TrendingDown,
              },
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-3.5 lg:px-6 first:lg:pl-0 last:lg:pr-8"
              >
                <item.icon
                  className="w-6 h-6 text-[#785B32] shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div>
                  <div className="font-semibold text-[#232522] text-sm sm:text-[15px] leading-tight">
                    {item.title}
                  </div>
                  <div className="text-[#54524C] text-[13px] mt-0.5 leading-snug">
                    {item.subtitle}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div
          className="hidden lg:block absolute right-0 bottom-0 w-7 h-7 bg-[#B7A486]"
          style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
          aria-hidden="true"
        />
      </section>

      {/* 2. Solar Solutions */}
      <section className="py-12 lg:py-14 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Editorial Intro Left */}
            <div className="lg:col-span-4 xl:col-span-3">
              <div className="inline-flex items-center gap-2.5 mb-2.5">
                <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                  Solar Solutions for Jamaica
                </span>
              </div>
              <h2 className="text-[30px] xl:text-[36px] font-semibold text-[#232522] leading-[1.15] tracking-tight">
                Complete solar solutions for homes and businesses
              </h2>
              <p className="text-[15px] text-[#54524C] leading-[1.6] mt-3.5">
                From design to installation and ongoing support, Essential Solar delivers reliable, cost-saving solar systems built for Jamaica&apos;s homes and businesses.
              </p>
            </div>

            {/* Three Angled Solution Cards Right */}
            <div className="lg:col-span-8 xl:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-0">
              {/* Card 1: Residential Solar (Ink Charcoal) */}
              <div className="surface-dark bg-[#232522] text-[#F7F4ED] clip-solution-slant rounded-lg lg:rounded-none px-6 py-7 lg:px-9 lg:py-8 flex flex-col justify-between min-h-[260px] relative">
                <div>
                  <div className="mb-4 text-[#F7F4ED] flex justify-start lg:justify-center">
                    <ResidentialSolarIcon className="w-16 h-12" />
                  </div>
                  <h3 className="text-[22px] font-semibold text-[#F7F4ED] mb-2 leading-[1.25] tracking-tight">
                    Residential Solar
                  </h3>
                  <p className="text-[#F7F4ED]/80 text-[14px] leading-relaxed">
                    Lower your home&apos;s electricity costs and protect your family from rising JPS rates with custom rooftop arrays.
                  </p>
                </div>
                <div className="pt-5 mt-auto">
                  <Link
                    to="/residential"
                    className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#D4C3A6] hover:text-[#F7F4ED] underline underline-offset-4 transition-colors"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Card 2: Commercial Solar (Limestone) */}
              <div className="bg-[#EAE4D9] text-[#232522] clip-solution-slant rounded-lg lg:rounded-none px-6 py-7 lg:px-9 lg:py-8 flex flex-col justify-between min-h-[260px] relative border border-[#D6CCB9] lg:border-0">
                <div>
                  <div className="mb-4 text-[#232522] flex justify-start lg:justify-center">
                    <CommercialSolarIcon className="w-16 h-12" />
                  </div>
                  <h3 className="text-[22px] font-semibold text-[#232522] mb-2 leading-[1.25] tracking-tight">
                    Commercial Solar
                  </h3>
                  <p className="text-[#54524C] text-[14px] leading-relaxed">
                    Reduce operational overhead and improve business continuity with high-output commercial installations.
                  </p>
                </div>
                <div className="pt-5 mt-auto">
                  <Link
                    to="/commercial"
                    className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#785B32] hover:text-[#232522] underline underline-offset-4 transition-colors"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Card 3: Battery Backup (Limestone) */}
              <div className="bg-[#EAE4D9] text-[#232522] clip-solution-slant rounded-lg lg:rounded-none px-6 py-7 lg:px-9 lg:py-8 flex flex-col justify-between min-h-[260px] relative border border-[#D6CCB9] lg:border-0">
                <div>
                  <div className="mb-4 text-[#232522] flex justify-start lg:justify-center">
                    <BatteryBoltIcon className="w-16 h-12" />
                  </div>
                  <h3 className="text-[22px] font-semibold text-[#232522] mb-2 leading-[1.25] tracking-tight">
                    Battery Backup
                  </h3>
                  <p className="text-[#54524C] text-[14px] leading-relaxed">
                    Stay powered when the grid goes down. Silent, automatic, and maintenance-free backup energy storage.
                  </p>
                </div>
                <div className="pt-5 mt-auto">
                  <Link
                    to="/battery"
                    className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#785B32] hover:text-[#232522] underline underline-offset-4 transition-colors"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Services Strip (Full-Width Ink Charcoal Band) */}
      <section className="surface-dark py-8 lg:py-9 bg-[#232522] text-[#F7F4ED] border-b border-[#F7F4ED]/10">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-4 items-center">
            <div className="lg:col-span-3">
              <div className="inline-flex items-center gap-2.5 mb-1.5">
                <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#D4C3A6]">
                  Our Services
                </span>
              </div>
              <h2 className="text-2xl xl:text-[1.75rem] font-semibold text-[#F7F4ED] leading-tight tracking-tight">
                A complete solar energy partner
              </h2>
            </div>

            <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-[#F7F4ED]/15">
              {[
                {
                  title: 'Easy Financing',
                  desc: 'Flexible payment plans designed for budget-friendly adoption.',
                  to: '/financing',
                  Icon: FinancingCoinIcon,
                },
                {
                  title: 'Quality Insurance',
                  desc: 'Tier-1 equipment with industry-leading warranties.',
                  to: '/warranty',
                  Icon: InsuranceShieldIcon,
                },
                {
                  title: 'Smart Monitoring',
                  desc: 'Track production and savings in real time from anywhere.',
                  to: '/battery',
                  Icon: MonitoringPulseIcon,
                },
                {
                  title: 'Service & Support',
                  desc: 'System diagnostics, retail hardware, and ongoing care.',
                  to: '/services',
                  Icon: ServiceToolsIcon,
                },
              ].map((svc, idx) => (
                <Link
                  key={idx}
                  to={svc.to}
                  className="flex items-center gap-3.5 lg:px-5 first:lg:pl-2 group transition-opacity hover:opacity-95"
                >
                  <svc.Icon className="w-9 h-9 text-[#F7F4ED] shrink-0 transition-transform group-hover:scale-105" />
                  <div>
                    <div className="font-semibold text-[#F7F4ED] text-sm sm:text-[15px] group-hover:text-[#D4C3A6] transition-colors">
                      {svc.title}
                    </div>
                    <p className="text-[#F7F4ED]/72 text-[13px] leading-snug mt-0.5">
                      {svc.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Product Catalog Showcase Carousel */}
      <HomeProductShowcase />

      {/* 4. Energy-Cost Story & Savings Calculator (Three-Zone Horizontal Section) */}
      <section id="calculator" className="bg-[#EAE4D9] border-b border-[#D6CCB9] overflow-hidden">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Zone: Solar Installation Photo with Angled Transition */}
          <div className="lg:col-span-3 relative min-h-[240px] sm:min-h-[300px] lg:min-h-[380px] bg-[#EAE4D9]">
            <img
              src={CALCULATOR_SOLAR_IMAGE}
              alt="Solar panels under a bright blue Jamaican sky"
              className="w-full h-full object-cover object-center lg:clip-story-photo block"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Center Zone: Tired of High JPS Bills? Story */}
          <div className="lg:col-span-4 bg-[#EAE4D9] px-6 sm:px-8 lg:px-8 xl:px-10 py-10 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                Tired of High JPS Bills?
              </span>
            </div>
            <h2 className="text-[28px] sm:text-[32px] xl:text-[36px] font-semibold text-[#232522] leading-[1.15] tracking-tight mb-3.5">
              Take control of your energy costs
            </h2>
            <p className="text-[15px] text-[#54524C] leading-[1.6] mb-5">
              Electricity costs in Jamaica are some of the highest in the region. Stop renting your power, protect appliances from surges, and gain 24/7 backup independence.
            </p>
            <div>
              <Link
                to="/residential"
                className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#785B32] hover:text-[#232522] underline underline-offset-4 transition-colors"
              >
                <span>Explore Residential Packages</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Zone: Embedded Panel Slate Calculator */}
          <div className="lg:col-span-5">
            <SolarCalculator variant="embedded" />
          </div>
        </div>
      </section>

      {/* 5. Four-Step Process */}
      <section className="py-12 lg:py-14 bg-[#F7F4ED] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Editorial Intro Left */}
            <div className="lg:col-span-3">
              <div className="inline-flex items-center gap-2.5 mb-2.5">
                <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                  Our Process
                </span>
              </div>
              <h2 className="text-[28px] sm:text-[34px] font-semibold text-[#232522] leading-[1.15] tracking-tight mb-2.5">
                A simple, proven 4-step process
              </h2>
              <p className="text-[15px] text-[#54524C] leading-[1.6]">
                From initial assessment to your first day of clean energy, we handle everything.
              </p>
            </div>

            {/* Four Compact Cards Right with Desktop Chevrons */}
            <div className="lg:col-span-9">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-stretch gap-4 lg:gap-1.5">
                {[
                  {
                    step: '01',
                    title: 'Consultation',
                    text: 'We analyze your bill and energy needs to find the perfect fit.',
                    Icon: ConsultationBubbleIcon,
                  },
                  {
                    step: '02',
                    title: 'System Design',
                    text: 'Our engineers create a custom blueprint for maximum efficiency.',
                    Icon: SystemDesignIcon,
                  },
                  {
                    step: '03',
                    title: 'Expert Install',
                    text: 'Certified technicians install your system with precision.',
                    Icon: ExpertHardHatIcon,
                  },
                  {
                    step: '04',
                    title: 'Activation',
                    text: 'Enjoy clean, reliable energy and monitor savings in real time.',
                    Icon: ActivationPowerIcon,
                  },
                ].map((item, idx, arr) => (
                  <div key={item.step} className="contents lg:flex lg:items-center lg:flex-1">
                    <div className="relative bg-[#EAE4D9] border border-[#D6CCB9] lg:border-0 clip-step-slant rounded-lg lg:rounded-none px-5 pt-7 pb-5 flex-1 h-full flex flex-col">
                      <span className="absolute top-0 left-3 lg:left-4 bg-[#232522] text-[#F7F4ED] font-bodoni font-semibold text-[12px] px-2.5 py-0.5 rounded-b-sm tabular-nums">
                        {item.step}
                      </span>
                      <div className="mb-3 text-[#232522] flex justify-start lg:justify-center">
                        <item.Icon className="w-9 h-9" />
                      </div>
                      <h3 className="text-[17px] font-semibold text-[#232522] mb-1 tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-[13px] text-[#54524C] leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                    {idx < arr.length - 1 && (
                      <ChevronRight
                        className="hidden lg:block w-4 h-4 text-[#785B32]/70 shrink-0 mx-0.5"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Videos and Testimonials (Paired Desktop Band) */}
      <section className="py-12 lg:py-14 bg-[#EAE4D9] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
            {/* Left Half: Videos Intro + Two YouTube Walkthroughs */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
              <div className="sm:col-span-4">
                <div className="inline-flex items-center gap-2.5 mb-2">
                  <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                  <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                    See It In Action
                  </span>
                </div>
                <h2 className="text-2xl sm:text-[1.75rem] font-semibold text-[#232522] leading-[1.15] tracking-tight mb-2.5">
                  Real Jamaican solar walkthroughs
                </h2>
                <p className="text-[14px] text-[#54524C] leading-[1.6] mb-4">
                  Explore real battery guidance and Jamaican customer installations delivering lower bills.
                </p>
                <Link
                  to="/case-studies"
                  className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#785B32] underline underline-offset-4 hover:text-[#232522] transition-colors"
                >
                  <span>View All Videos</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="sm:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <YouTubeEmbed
                    videoId="PDb9uWD9Iv4"
                    title="Gel vs. Lithium Batteries — Essential Solar Jamaica"
                  />
                  <h3 className="text-[15px] font-semibold text-[#232522] mt-3 mb-1">
                    Gel vs. lithium batteries
                  </h3>
                  <p className="text-[13px] text-[#54524C] leading-relaxed">
                    Explore battery storage options before choosing a solar system in Jamaica.
                  </p>
                </div>

                <div>
                  <YouTubeEmbed
                    videoId="dIHJNOqo_Zo"
                    title="Reducing Your JPS Bill in Kingston — Essential Solar"
                  />
                  <h3 className="text-[15px] font-semibold text-[#232522] mt-3 mb-1">
                    Reducing your JPS bill in Kingston
                  </h3>
                  <p className="text-[13px] text-[#54524C] leading-relaxed">
                    See an Essential Solar video walkthrough focused on cutting a Kingston electricity bill.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Half: Approved Verified Customer Testimonials Carousel */}
            <div className="lg:col-span-5 lg:pl-7 lg:border-l lg:border-[#D6CCB9]">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <div className="inline-flex items-center gap-2.5 mb-1.5">
                    <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
                    <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                      What Our Customers Say
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-[1.75rem] font-semibold text-[#232522] leading-[1.15] tracking-tight">
                    Trusted by homeowners and businesses islandwide
                  </h2>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 pt-1">
                  <button
                    type="button"
                    onClick={handlePrevReview}
                    aria-label="Previous customer testimonial"
                    className="w-8 h-8 rounded border border-[#D6CCB9] bg-[#F7F4ED] hover:bg-[#232522] hover:text-[#F7F4ED] hover:border-[#232522] text-[#232522] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextReview}
                    aria-label="Next customer testimonial"
                    className="w-8 h-8 rounded border border-[#D6CCB9] bg-[#F7F4ED] hover:bg-[#232522] hover:text-[#F7F4ED] hover:border-[#232522] text-[#232522] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {visibleTestimonials.map((review) => (
                  <article
                    key={review.name}
                    className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-md p-5 flex flex-col justify-between min-h-[195px]"
                  >
                    <div>
                      <span
                        className="font-bodoni font-semibold text-3xl leading-none text-[#785B32] block mb-1.5 select-none"
                        aria-hidden="true"
                      >
                        &ldquo;
                      </span>
                      <p className="text-[13.5px] text-[#232522] leading-relaxed">
                        {review.quote}
                      </p>
                    </div>
                    <div className="pt-4 mt-3 border-t border-[#D6CCB9] flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-full bg-[#232522] text-[#D4C3A6] font-semibold text-xs flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        {review.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-[#232522] text-xs">
                          {review.name}
                        </div>
                        <div className="text-[#54524C] text-[12px]">{review.meta}</div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured 1 kW Solar Box Spotlight */}
      <HomeSolarBoxFeature />

      {/* Google Reviews Carousel */}
      <GoogleReviewsCarousel />

      {/* 7. Newsletter Strip (Limestone Horizontal Bar) */}
      <section className="py-7 bg-[#EAE4D9] border-b border-[#D6CCB9]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-center gap-3.5">
              <Mail
                className="w-7 h-7 text-[#785B32] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div>
                <h2 className="text-lg sm:text-xl font-semibold text-[#232522] leading-tight tracking-tight">
                  Get Essential Solar updates
                </h2>
                <p className="text-sm text-[#54524C] mt-0.5">
                  Tips, savings advice, special offers, and new installation case studies in Jamaica.
                </p>
              </div>
            </div>

            <div className="lg:pl-8 lg:border-l lg:border-[#D6CCB9] w-full lg:max-w-lg">
              {subDone ? (
                <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#F7F4ED] border border-[#D6CCB9] text-[#232522] text-sm font-medium">
                  <CheckCircle className="w-4 h-4 text-[#785B32]" aria-hidden="true" />
                  <span>Thanks for subscribing to Essential Solar updates.</span>
                </div>
              ) : (
                <div>
                  <form
                    onSubmit={handleSubscribe}
                    noValidate
                    className="flex flex-col sm:flex-row gap-2.5"
                  >
                    <label htmlFor="homepage-newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="homepage-newsletter-email"
                      type="email"
                      required
                      value={subEmail}
                      onChange={(e) => {
                        setSubEmail(e.target.value);
                        if (subError) setSubError(null);
                      }}
                      placeholder="Enter your email address"
                      className="flex-grow px-4 py-2.5 rounded-md bg-[#F7F4ED] border border-[#D6CCB9] text-sm text-[#232522] placeholder:text-[#54524C]/70 focus:outline-none focus:border-[#232522]"
                    />
                    <button
                      type="submit"
                      disabled={subSaving}
                      className="px-6 py-2.5 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-[15px] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                    >
                      {subSaving ? 'Subscribing...' : 'Subscribe'}
                    </button>
                  </form>
                  {subError && (
                    <p role="alert" className="text-xs text-[#A63A32] font-medium mt-1.5">
                      {subError}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Final Assessment CTA */}
      <section className="surface-dark bg-[#232522] text-[#F7F4ED] overflow-hidden">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[280px] overflow-hidden">
            <img
              src={CLOSING_CTA_IMAGE}
              alt="Tropical Jamaican home with rooftop solar panel array overlooking a pool"
              className="w-full h-full lg:absolute lg:inset-0 object-cover object-top block"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="lg:col-span-7 lg:-ml-12 relative z-10 bg-[#232522] clip-cta-navy px-6 sm:px-10 lg:px-16 py-10 lg:py-12 flex flex-col justify-center">
            <h2 className="text-[30px] sm:text-[36px] xl:text-[40px] font-semibold text-[#F7F4ED] leading-[1.15] tracking-tight mb-2.5">
              Ready to stop paying the power company?
            </h2>
            <p className="text-[16px] sm:text-[17px] text-[#F7F4ED]/80 mb-6 max-w-xl leading-[1.55]">
              Get a free, no-obligation assessment and find out how much you can save with solar.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/book"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[15px] transition-colors whitespace-nowrap"
              >
                <span>Request Free Assessment</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md border border-[#F7F4ED]/35 bg-transparent hover:bg-[#F7F4ED]/10 text-[#F7F4ED] font-medium text-[15px] transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4 text-[#B7A486]" aria-hidden="true" />
                <span>Shop Solar Equipment</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
