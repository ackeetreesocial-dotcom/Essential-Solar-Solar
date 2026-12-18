import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sun } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { PRODUCTS } from '../data';
import ProductInquiryModal from './ProductInquiryModal';

export function HomeSolarBoxFeature() {
  const { products } = useProducts();
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const solarBoxProduct = useMemo(() => {
    return (
      products.find((p) => p.id === 'solar-box-1kw') ||
      products.find((p) => p.name?.toLowerCase().includes('solar box')) ||
      PRODUCTS.find((p) => p.id === 'solar-box-1kw')!
    );
  }, [products]);

  const primaryImg =
    solarBoxProduct?.imageUrl || solarBoxProduct?.images?.[0]?.url || '';
  const productHref = `/product/${solarBoxProduct?.id || 'solar-box-1kw'}`;
  const priceValue = Number(solarBoxProduct?.price || 138000);

  return (
    <section
      aria-label="Featured 1 kW Solar Box"
      className="w-full bg-white border-b border-[#D6CCB9] overflow-hidden"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Full-Bleed Studio Product Stage */}
        <Link
          to={productHref}
          aria-label="View 1 kW Solar Box details"
          className="lg:col-span-6 bg-white relative flex items-center justify-center px-6 py-10 sm:px-10 sm:py-12 lg:py-14 lg:pl-12 lg:pr-20 xl:pl-16 xl:pr-24 min-h-[320px] sm:min-h-[380px] lg:min-h-[460px] xl:min-h-[500px] group overflow-hidden"
        >
          {primaryImg ? (
            <img
              src={primaryImg}
              alt={solarBoxProduct?.name || '1 kW Solar Box'}
              className="w-full max-w-[460px] xl:max-w-[520px] max-h-[320px] sm:max-h-[370px] lg:max-h-[420px] object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full max-w-[380px] aspect-[4/3] rounded-xl bg-[#F7F4ED] border border-[#D6CCB9] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-12 h-12 rounded-lg bg-white border border-[#D6CCB9] flex items-center justify-center mb-3 text-[#785B32]">
                <Sun className="w-6 h-6" aria-hidden="true" />
              </div>
              <span className="font-bodoni font-semibold text-[#232522] text-lg">
                1 kW Solar Box
              </span>
              <span className="text-xs text-[#54524C] mt-1">
                2,009 Wh Lithium Iron Battery · 550 W Panel Included
              </span>
            </div>
          )}
        </Link>

        {/* Right Full-Bleed Diagonal Ink Charcoal Feature Panel */}
        <div className="surface-dark lg:col-span-6 lg:-ml-16 relative z-10 bg-[#232522] text-[#F7F4ED] clip-solar-box-panel px-6 py-12 sm:px-10 sm:py-14 lg:pl-28 lg:pr-12 xl:pl-36 xl:pr-20 lg:py-16 flex flex-col justify-center">
          <div className="max-w-lg">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#D4C3A6]">
                Portable Backup Power
              </span>
            </div>

            <h2 className="text-[36px] sm:text-[44px] xl:text-[52px] font-bodoni font-semibold text-[#F7F4ED] leading-[1.06] tracking-tight text-balance">
              1 kW Solar Box
            </h2>

            <p className="mt-3.5 text-[16px] sm:text-[18px] text-[#F7F4ED]/85 leading-[1.55] max-w-md">
              Compact backup power for everyday essentials.
            </p>

            <p className="mt-4 text-[13.5px] sm:text-[14px] text-[#F7F4ED]/70 leading-relaxed">
              <span>2,009 Wh LiFePO4 battery</span>
              <span className="mx-2 text-[#B7A486]/60" aria-hidden="true">
                ·
              </span>
              <span>Pure sine wave</span>
              <span className="mx-2 text-[#B7A486]/60" aria-hidden="true">
                ·
              </span>
              <span>550 W solar panel included</span>
            </p>

            <div className="mt-5 pt-5 border-t border-[#B7A486]/25 flex items-baseline gap-3">
              <span className="text-[26px] sm:text-[30px] font-sans font-semibold text-[#F7F4ED] tabular-nums tracking-tight">
                <span className="text-[16px] font-medium text-[#B7A486] mr-1">J$</span>
                {priceValue.toLocaleString()}
              </span>
              <span className="text-[13px] text-[#F7F4ED]/65">
                Includes panel, mounting &amp; wiring kit
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5">
              <Link
                to={productHref}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[15px] leading-none transition-colors whitespace-nowrap shrink-0 shadow-xs"
              >
                <span>View Solar Box</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => setInquiryOpen(true)}
                className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#D4C3A6] hover:text-[#F7F4ED] underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Enquire About This Kit</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <ProductInquiryModal
        product={inquiryOpen ? solarBoxProduct : null}
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
      />
    </section>
  );
}
