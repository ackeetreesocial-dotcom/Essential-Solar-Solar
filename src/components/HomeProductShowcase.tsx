import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useStoreSettings } from '../context/StoreSettingsContext';
import ProductInquiryModal from './ProductInquiryModal';
import { COLLECTIONS } from '../data';
import { matchProductToRules } from '../lib/collections';
import { Product } from '../types';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Sun,
  ArrowRight,
  ShoppingCart,
  FileText,
  MessageSquare,
} from 'lucide-react';

interface LiveReviewAgg {
  sum: number;
  count: number;
}

export function HomeProductShowcase() {
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { inventoryManagementEnabled } = useStoreSettings();
  const navigate = useNavigate();

  const [collections, setCollections] = useState<any[]>(COLLECTIONS);
  const [collectionProducts, setCollectionProducts] = useState<any[]>([]);
  const [reviewMap, setReviewMap] = useState<Record<string, LiveReviewAgg>>({});
  const [activeCollectionId, setActiveCollectionId] = useState<string>('all');
  const [inquiryProduct, setInquiryProduct] = useState<Product | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Sync collections and collection_products from Firestore (matching Shop.tsx)
  useEffect(() => {
    const unsubColl = onSnapshot(
      collection(db, 'collections'),
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((d) => list.push({ id: d.id, ...d.data() }));
        if (list.length > 0) {
          setCollections(list);
        } else {
          setCollections(COLLECTIONS);
        }
      },
      () => {
        setCollections(COLLECTIONS);
      }
    );

    const unsubLinks = onSnapshot(
      collection(db, 'collection_products'),
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((d) => list.push({ id: d.id, ...d.data() }));
        setCollectionProducts(list);
      },
      () => {}
    );

    const unsubReviews = onSnapshot(
      collection(db, 'product_reviews'),
      (snapshot) => {
        const agg: Record<string, LiveReviewAgg> = {};
        snapshot.forEach((d) => {
          const data = d.data() as any;
          if (!data.productId) return;
          if (!agg[data.productId]) {
            agg[data.productId] = { sum: 0, count: 0 };
          }
          agg[data.productId].sum += Number(data.rating) || 0;
          agg[data.productId].count += 1;
        });
        setReviewMap(agg);
      },
      () => {}
    );

    return () => {
      unsubColl();
      unsubLinks();
      unsubReviews();
    };
  }, []);

  const activeProducts = useMemo(
    () =>
      products.filter(
        (p) => p.status !== 'Draft' && p.status !== 'Archived'
      ),
    [products]
  );

  const visibleCollections = useMemo(
    () =>
      collections.filter((c) => !c.status || c.status === 'active'),
    [collections]
  );

  const filteredProducts = useMemo(() => {
    if (activeCollectionId === 'all') return activeProducts;

    const targetColl = visibleCollections.find((c) => c.id === activeCollectionId);
    if (!targetColl) return activeProducts;

    const collType = targetColl.collection_type || targetColl.type || 'manual';
    if (collType === 'automated' && targetColl.rule_set) {
      return activeProducts.filter((p) => matchProductToRules(p, targetColl.rule_set));
    }

    const linkedIds = new Set(
      collectionProducts
        .filter((cp) => cp.collectionId === targetColl.id)
        .map((cp) => cp.productId)
    );

    if (linkedIds.size > 0) {
      return activeProducts.filter((p) => linkedIds.has(p.id));
    }

    return activeProducts.filter(
      (p) =>
        p.category?.toLowerCase() === targetColl.title?.toLowerCase() ||
        p.tags?.some((t) => t.toLowerCase() === targetColl.title?.toLowerCase())
    );
  }, [activeCollectionId, activeProducts, visibleCollections, collectionProducts]);

  const updateScrollState = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    const timer = setTimeout(updateScrollState, 60);
    return () => clearTimeout(timer);
  }, [activeCollectionId, filteredProducts.length]);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [filteredProducts.length]);

  const handleCarouselScroll = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.75));
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const handleOrderNow = (product: Product) => {
    if (product.productType === 'variable' && product.variants && product.variants.length > 0) {
      navigate(`/product/${product.id}`);
      return;
    }
    addToCart(product, 1);
    navigate('/cart');
  };

  if (activeProducts.length === 0) return null;

  return (
    <section
      aria-label="Solar equipment catalog"
      className="py-12 lg:py-14 bg-[#F7F4ED] border-b border-[#D6CCB9]"
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Section Header + Carousel Arrows */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-2">
              <span className="w-6 h-[1.5px] bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium tracking-[0.10em] uppercase text-[#785B32]">
                Equipment &amp; Systems
              </span>
            </div>
            <h2 className="text-[30px] sm:text-[34px] font-semibold text-[#232522] leading-[1.15] tracking-tight">
              Shop our solar catalog
            </h2>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#785B32] underline underline-offset-3 hover:text-[#232522] transition-colors mr-2"
            >
              <span>Browse full shop</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleCarouselScroll('left')}
                disabled={!canScrollLeft}
                aria-label="Scroll products left"
                className="w-9 h-9 rounded-md border border-[#D6CCB9] bg-[#EAE4D9] hover:bg-[#232522] hover:text-[#F7F4ED] text-[#232522] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleCarouselScroll('right')}
                disabled={!canScrollRight}
                aria-label="Scroll products right"
                className="w-9 h-9 rounded-md border border-[#D6CCB9] bg-[#EAE4D9] hover:bg-[#232522] hover:text-[#F7F4ED] text-[#232522] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Collection Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter solar catalog by collection"
          className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-2 mb-6 border-b border-[#D6CCB9]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCollectionId === 'all'}
            onClick={() => setActiveCollectionId('all')}
            className={`px-4 py-2 rounded-md text-[14px] font-medium whitespace-nowrap border transition-colors cursor-pointer ${
              activeCollectionId === 'all'
                ? 'bg-[#232522] text-[#F7F4ED] border-[#232522]'
                : 'bg-[#EAE4D9] text-[#232522] border-[#D6CCB9] hover:border-[#232522]'
            }`}
          >
            All Products ({activeProducts.length})
          </button>

          {visibleCollections.map((coll) => {
            const isActive = activeCollectionId === coll.id;
            return (
              <button
                key={coll.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCollectionId(coll.id)}
                className={`px-4 py-2 rounded-md text-[14px] font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#232522] text-[#F7F4ED] border-[#232522]'
                    : 'bg-[#EAE4D9] text-[#232522] border-[#D6CCB9] hover:border-[#232522]'
                }`}
              >
                {coll.title}
              </button>
            );
          })}
        </div>

        {/* Carousel Track: 4 Product Blocks Visible on Desktop */}
        {filteredProducts.length === 0 ? (
          <div className="bg-[#EAE4D9] border border-[#D6CCB9] rounded-lg p-8 text-center text-sm text-[#54524C]">
            No products currently listed in this collection.
          </div>
        ) : (
          <div
            ref={trackRef}
            onScroll={updateScrollState}
            className="flex gap-5 overflow-x-auto scrollbar-none scroll-smooth snap-x snap-mandatory pb-1"
          >
            {filteredProducts.map((product) => {
              const primaryImg = product.imageUrl || product.images?.[0]?.url || '';
              const agg = reviewMap[product.id];
              const reviewCount = agg ? agg.count : (product.reviews ?? 0);
              const rawRating = agg && agg.count > 0
                ? agg.sum / agg.count
                : (product.rating ?? 0);
              const roundedStars = Math.round(rawRating);

              const isOutOfStock = inventoryManagementEnabled
                ? (product.productType === 'variable' && product.variants?.length
                    ? !product.variants.some((v) => (v.inventory || 0) > 0) && !product.inStock
                    : (product.inventory !== undefined ? product.inventory <= 0 : false) && !product.inStock)
                : false;

              return (
                <article
                  key={product.id}
                  className="w-[84%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)] shrink-0 snap-start bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-lg overflow-hidden flex flex-col justify-between hover:border-[#785B32]/70 transition-colors"
                >
                  <div>
                    {/* Product Image */}
                    <Link
                      to={`/product/${product.id}`}
                      className="block relative aspect-[4/3] bg-white border-b border-[#D6CCB9] overflow-hidden p-4 group"
                    >
                      {primaryImg ? (
                        <img
                          src={primaryImg}
                          alt={product.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full rounded-md bg-[#F7F4ED] border border-[#D6CCB9] flex flex-col items-center justify-center p-4 text-center">
                          <div className="w-11 h-11 rounded-md bg-white border border-[#D6CCB9] flex items-center justify-center mb-2 text-[#785B32]">
                            <Sun className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <span className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#54524C]">
                            {product.category || 'Photo Coming Soon'}
                          </span>
                        </div>
                      )}
                    </Link>

                    {/* Content Body */}
                    <div className="p-5 flex flex-col">
                      {/* Brand */}
                      <div className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#785B32] mb-1">
                        {product.brand || 'Essential Solar'}
                      </div>

                      {/* Product Name */}
                      <Link to={`/product/${product.id}`} className="block mb-1.5">
                        <h3 className="text-[16px] font-semibold text-[#232522] hover:text-[#785B32] transition-colors leading-snug line-clamp-2 min-h-[2.75rem]">
                          {product.name}
                        </h3>
                      </Link>

                      {/* Product Description */}
                      <p className="text-[13px] text-[#54524C] leading-relaxed line-clamp-2 min-h-[2.25rem] mb-3">
                        {product.shortDescription || product.description}
                      </p>

                      {reviewCount > 0 && (
                        <div className="flex items-center gap-1.5">
                          <div className="flex items-center" aria-label={`Rated ${rawRating} out of 5`}>
                            {[...Array(5)].map((_, idx) => (
                              <Star
                                key={idx}
                                className={`w-3.5 h-3.5 ${
                                  idx < roundedStars
                                    ? 'text-[#785B32] fill-[#785B32]'
                                    : 'text-[#D6CCB9] fill-[#D6CCB9]'
                                }`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <span className="text-[12px] font-medium text-[#54524C]">
                            ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3.5 border-t border-[#D6CCB9] bg-[#F7F4ED] flex flex-col gap-3">
                    <div className="flex flex-col">
                      <span className="block text-[11px] font-medium uppercase tracking-[0.10em] text-[#54524C] mb-0.5">
                        {inventoryManagementEnabled ? 'Price' : 'Est. Price'}
                      </span>
                      <span className="text-xl leading-tight font-sans font-semibold tracking-tight text-[#232522] tabular-nums">
                        <span className="text-sm font-medium text-[#785B32] mr-0.5">J$</span>
                        {Number(product.price || 0).toLocaleString()}
                      </span>
                    </div>

                    {inventoryManagementEnabled ? (
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => handleOrderNow(product)}
                        className="w-full h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-medium text-xs transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isOutOfStock ? 'Out of Stock' : 'Order Now'}</span>
                      </button>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setInquiryProduct(product)}
                          className="h-10 inline-flex items-center justify-center gap-1.5 px-3 rounded-md border border-[#D6CCB9] bg-[#EAE4D9]/70 hover:border-[#232522] hover:bg-[#EAE4D9] text-[#232522] font-medium text-xs transition-colors cursor-pointer whitespace-nowrap"
                          title="Send Enquiry"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#785B32] shrink-0" aria-hidden="true" />
                          <span>Enquire</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOrderNow(product)}
                          className="h-10 inline-flex items-center justify-center gap-1.5 px-3 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-medium text-xs transition-colors cursor-pointer whitespace-nowrap"
                          title="Request a Quote"
                        >
                          <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Quote</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ProductInquiryModal
        product={inquiryProduct}
        isOpen={!!inquiryProduct}
        onClose={() => setInquiryProduct(null)}
      />
    </section>
  );
}
