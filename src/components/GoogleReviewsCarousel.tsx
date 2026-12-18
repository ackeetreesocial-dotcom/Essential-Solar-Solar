import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Star, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const GOOGLE_REVIEWS_URL = 'https://share.google/DFNgnksmzFFNOFiae';

interface GoogleReviewItem {
  id: string;
  author: string;
  meta: string;
  timeAgo: string;
  text: string;
  truncated?: boolean;
}

const GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    id: 'leighton',
    author: 'Leighton',
    meta: '4 reviews',
    timeAgo: 'a week ago',
    text: 'I got the system installed mid August, since the system was installed I added 2 additional 12000BTU AC. Which brings me to a total of 4 AC. The system consists of a Deye 12KW Inverter, 2 Deye 10KW Lithium battery and 10 625W solar panels.',
    truncated: true,
  },
  {
    id: 'latoya-jacobs',
    author: 'Latoya Jacobs',
    meta: '1 review · 2 photos',
    timeAgo: '3 months ago',
    text: 'As a woman, I was initially a bit hesitant about making such a big investment, but the team at Essential Solar made the entire process easy and stress-free. They were very thorough in explaining the system, how it works, and everything I',
    truncated: true,
  },
  {
    id: 'dave-michael-laing',
    author: 'Dave-Michael Laing',
    meta: 'Local Guide · 10 reviews',
    timeAgo: '3 months ago',
    text: 'Essential Solar #1. Pre-sales was excellent. They took the time to explain the different components',
    truncated: true,
  },
  {
    id: 'paul-campbell',
    author: 'Paul Campbell',
    meta: '5 reviews',
    timeAgo: '4 months ago',
    text: 'Essential Solar came to my attention through a series of YouTube presentations introducing the company and educating the public on solar use and installation. I have found them to be quite informative and been impressed with their level of',
    truncated: true,
  },
  {
    id: 'aiden-desnoes',
    author: 'Aiden Desnoes',
    meta: '1 review',
    timeAgo: '3 months ago',
    text: 'Really great experience with this solar company. The team was professional, friendly, and knowledgeable from start to finish. They explained everything clearly, showed up on time, and did a clean, professional job with the installation.',
    truncated: true,
  },
  {
    id: 'lisa-lr',
    author: 'Lisa LR',
    meta: '5 reviews · 3 photos',
    timeAgo: '3 months ago',
    text: 'I’m very happy with the solar system installed by Essential Solar. The team did a great job with the installation, and everything has been working perfectly so far. I have had no issues with the system and I’m very satisfied with the',
    truncated: true,
  },
  {
    id: 'peter-singh',
    author: 'Peter Singh',
    meta: '1 review · 1 photo',
    timeAgo: '2 months ago',
    text: 'My lightbill was once well over $100,000 a month. It is now less than $1,500. I love how polite the technicians were and they helped me understand everything along the way.',
  },
  {
    id: 'richard-stewart',
    author: 'Richard Stewart',
    meta: '3 reviews',
    timeAgo: '3 months ago',
    text: 'Essential Solar has been a blessing. Their staff is knowledgeable, courteous on made the entire process convenient. When I needed remote support their consultant provided me with the spot on information and guidance to resolve my concerns.',
    truncated: true,
  },
  {
    id: 'robin-hall',
    author: 'Robin Hall',
    meta: '1 review · 1 photo',
    timeAgo: '3 months ago',
    text: "Essential Solar's team is efficient, reliable and easy to communicate with. Solid warranty, which they honour. Will continue doing buisness with them.",
  },
  {
    id: 'justin',
    author: 'Justin',
    meta: 'Local Guide · 13 reviews',
    timeAgo: '3 months ago',
    text: 'I’m extremely pleased with my solar panels and the difference they’ve made for my home. Since having them installed, my electricity bill has been reduced tremendously, which has made a huge difference in my expenses.',
    truncated: true,
  },
  {
    id: 'kaitlin-moses',
    author: 'Kaitlin Moses',
    meta: '3 reviews · 1 photo',
    timeAgo: '3 months ago',
    text: 'I’m very happy with my experience with Essential Solar. Since making the switch to solar, I’ve noticed a big difference in my electricity bill, and having a much cheaper light bill has been a huge benefit. The team was professional,',
    truncated: true,
  },
  {
    id: 'leigha-massias',
    author: 'Leigha Massias',
    meta: '2 reviews',
    timeAgo: '3 months ago',
    text: 'Honestly great customer service and really good prices! Since getting the solar panels, our light bill has gone down so much! The whole process was easy, and I love that they distribute solar panels throughout the Caribbean. Definitely recommenddd!',
  },
];

function GoogleGMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.26 0-6.02-2.2-7-5.16H1.01v3.14C3.05 21.2 7.21 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5 14.01c-.25-.74-.39-1.54-.39-2.36s.14-1.62.39-2.36V6.15H1.01C.37 7.43 0 8.87 0 11.65s.37 4.22 1.01 5.5l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.8 1.01 6.85l3.99 3.14C5.98 6.97 8.74 4.77 12 4.77z"
      />
    </svg>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/[\s-]+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getVisibleCount(): number {
  if (typeof window === 'undefined') return 4;
  if (window.innerWidth >= 1024) return 4;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

export function GoogleReviewsCarousel({ className = '' }: { className?: string }) {
  const [perPage, setPerPage] = useState<number>(getVisibleCount);
  const [pageIndex, setPageIndex] = useState<number>(0);

  useEffect(() => {
    const onResize = () => {
      const nextCount = getVisibleCount();
      setPerPage((prev) => {
        if (prev !== nextCount) {
          setPageIndex(0);
        }
        return nextCount;
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const totalPages = Math.ceil(GOOGLE_REVIEWS.length / perPage);
  const safePageIndex = pageIndex % totalPages;
  const startIndex = safePageIndex * perPage;
  const visibleReviews = GOOGLE_REVIEWS.slice(startIndex, startIndex + perPage);

  const handlePrev = () => {
    setPageIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    setPageIndex((prev) => (prev + 1) % totalPages);
  };

  return (
    <section
      aria-label="Google customer reviews"
      className={`py-12 lg:py-14 bg-[#F7F4ED] border-b border-[#D6CCB9] ${className}`}
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7 pb-5 border-b border-[#D6CCB9]">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <GoogleGMark className="w-8 h-8 shrink-0" />
              <h2 className="text-[30px] sm:text-[34px] font-semibold text-[#232522] leading-[1.15] tracking-tight">
                Google reviews
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#54524C]">
              <div className="flex items-center gap-0.5 text-[#785B32]" aria-label="5 out of 5 stars on Google">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <span className="font-bodoni font-semibold text-base text-[#232522] tabular-nums">5.0</span>
              <span aria-hidden="true" className="text-[#B7A486]">·</span>
              <span>See what homeowners and businesses across Jamaica are saying about Essential Solar on Google.</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto shrink-0">
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-medium text-[15px] leading-[1.35] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Read reviews on Google</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#B7A486]" aria-hidden="true" />
            </a>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous Google reviews"
                className="w-10 h-10 rounded-md border border-[#D6CCB9] bg-[#EAE4D9] hover:bg-[#232522] hover:text-[#F7F4ED] text-[#232522] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next Google reviews"
                className="w-10 h-10 rounded-md border border-[#D6CCB9] bg-[#EAE4D9] hover:bg-[#232522] hover:text-[#F7F4ED] text-[#232522] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 4-Card Carousel Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${perPage}-${safePageIndex}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {visibleReviews.map((review) => (
              <article
                key={review.id}
                className="bg-[#EAE4D9]/70 border border-[#D6CCB9] rounded-lg p-5 flex flex-col justify-between min-h-[250px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div className="flex items-center gap-0.5 text-[#785B32]" aria-label="5 out of 5 stars">
                      {[...Array(5)].map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <GoogleGMark className="w-4 h-4 shrink-0" />
                  </div>

                  <p className="text-[14px] text-[#232522] leading-[1.6]">
                    &ldquo;{review.text}
                    {review.truncated ? '…' : ''}&rdquo;
                  </p>

                  {review.truncated && (
                    <a
                      href={GOOGLE_REVIEWS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-2 text-[13px] font-semibold text-[#785B32] underline underline-offset-3 hover:text-[#232522] transition-colors"
                    >
                      Read more on Google
                    </a>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-[#D6CCB9] flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full bg-[#232522] text-[#F7F4ED] font-semibold text-xs flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    {getInitials(review.author)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-[#232522] text-sm truncate">
                      {review.author}
                    </div>
                    <div className="text-[12px] text-[#54524C] truncate">
                      {review.meta} · {review.timeAgo}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Pagination Controls */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-[13px] text-[#54524C] tabular-nums">
            Showing {startIndex + 1}–{Math.min(startIndex + perPage, GOOGLE_REVIEWS.length)} of {GOOGLE_REVIEWS.length} Google reviews
          </div>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Google reviews pages">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const isActive = idx === safePageIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show reviews page ${idx + 1} of ${totalPages}`}
                  onClick={() => setPageIndex(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    isActive
                      ? 'w-7 bg-[#232522]'
                      : 'w-2.5 bg-[#D6CCB9] hover:bg-[#785B32]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
