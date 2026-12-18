import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { PRODUCTS } from '../data';

const LIVING_ROOM_BACKDROP_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FLiving_Room_1920x1080.webp?alt=media&token=26892df7-c82e-41a1-9848-74f2eed5ef41';

const SOLAR_BOX_CUTOUT_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/essential-solar.firebasestorage.app/o/public%2FIsolated%20Solar%20Box%20power%20cabinet.png?alt=media&token=e6972745-f021-440d-803d-3ff20ea7ad47';

export function ResidentialSolarBoxBanner() {
  const { products } = useProducts();

  const solarBoxProduct = useMemo(() => {
    return (
      products.find((p) => p.id === 'solar-box-1kw') ||
      products.find((p) => p.name?.toLowerCase().includes('solar box')) ||
      PRODUCTS.find((p) => p.id === 'solar-box-1kw')!
    );
  }, [products]);

  const productHref = `/product/${solarBoxProduct?.id || 'solar-box-1kw'}`;
  const priceValue = Number(solarBoxProduct?.price || 138000);

  return (
    <section
      aria-label="1 kW Solar Box Home Backup Feature"
      className="surface-dark relative w-full bg-[#232522] text-[#F7F4ED] border-b border-[#D6CCB9] overflow-hidden"
    >
      {/* Full-Bleed Home Living Room Backdrop */}
      <img
        src={LIVING_ROOM_BACKDROP_IMAGE}
        alt="Jamaican home living room powered by the Essential Solar 1 kW Solar Box"
        className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        referrerPolicy="no-referrer"
      />

      {/* Directional Contrast Scrim — Keeps Left Typography Crisp While Showcasing the Room */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(96deg, rgba(35,37,34,0.93) 0%, rgba(35,37,34,0.82) 38%, rgba(35,37,34,0.34) 68%, rgba(35,37,34,0.12) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#232522]/70 via-transparent to-[#232522]/20"
        aria-hidden="true"
      />

      {/* Flyer Content Layer */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-14 lg:py-16 min-h-[500px] sm:min-h-[540px] lg:min-h-[580px] flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
        {/* Left Flyer Copy & Product CTA */}
        <div className="max-w-xl lg:my-auto">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <span className="w-7 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
            <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#D4C3A6]">
              Plug-and-Power Home Backup
            </span>
          </div>

          <h2 className="text-[34px] sm:text-[44px] xl:text-[52px] font-semibold text-[#F7F4ED] leading-[1.06] tracking-tight text-balance">
            Keep your home running with the{' '}
            <span className="font-bodoni font-semibold text-[#D4C3A6]">
              1 kW Solar Box
            </span>
          </h2>

          <p className="mt-4 text-[16px] sm:text-[18px] text-[#F7F4ED]/88 leading-[1.55] max-w-[46ch]">
            Power your TV, fans, Wi-Fi, lights, and everyday essentials without waiting on a full rooftop installation—ready straight out of the box with a 550 W solar panel included.
          </p>

          <div className="mt-6 pt-5 border-t border-[#F7F4ED]/20 flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
            <span className="text-[28px] sm:text-[32px] font-sans font-semibold text-[#F7F4ED] tabular-nums tracking-tight leading-none">
              <span className="text-[16px] font-medium text-[#B7A486] mr-1">
                J$
              </span>
              {priceValue.toLocaleString()}
            </span>
            <span className="text-[13.5px] text-[#F7F4ED]/78">
              2,009 Wh LiFePO4 battery
              <span className="mx-2 text-[#B7A486]/70" aria-hidden="true">
                ·
              </span>
              Pure sine wave
              <span className="mx-2 text-[#B7A486]/70" aria-hidden="true">
                ·
              </span>
              Panel &amp; wiring kit included
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              to={productHref}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-md bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] font-semibold text-[15px] leading-none transition-colors whitespace-nowrap shrink-0 shadow-md"
            >
              <span>View 1 kW Solar Box</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Bottom-Right Transparent Solar Box Cutout Overlay */}
        <Link
          to={productHref}
          aria-label="Inspect 1 kW Solar Box product details"
          className="group self-start sm:self-end lg:self-end w-full max-w-[290px] sm:max-w-[320px] xl:max-w-[360px] flex items-end justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#B7A486] rounded-md"
        >
          <img
            src={SOLAR_BOX_CUTOUT_IMAGE}
            alt={solarBoxProduct?.name || '1 kW Solar Box'}
            className="w-full h-auto max-h-[300px] sm:max-h-[320px] xl:max-h-[360px] object-contain drop-shadow-[0_22px_28px_rgba(0,0,0,0.58)] transition-transform duration-300 ease-out group-hover:scale-[1.03] block"
            referrerPolicy="no-referrer"
          />
        </Link>
      </div>
    </section>
  );
}
