import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useInventory } from '../context/InventoryContext';
import { useStoreSettings } from '../context/StoreSettingsContext';
import {
  ShoppingCart,
  ShieldCheck,
  Truck,
  Star,
  MessageSquare,
  ChevronRight,
  Heart,
  AlertTriangle,
  CheckCircle,
  Package,
  Sun,
  FileText,
} from 'lucide-react';
import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import SEO from '../components/SEO';
import ProductInquiryModal from '../components/ProductInquiryModal';
import { collection, query, where, onSnapshot, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { auditAndSanitizeReview } from '../lib/securityGateway';
import { buildWhatsAppUrl } from '../lib/storeConstants';

function parseInlineMarkdown(text: string): string {
  let result = text;
  result = result.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  result = result.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  result = result.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  result = result.replace(/_([^_]+)_/g, '<em>$1</em>');
  result = result.replace(
    /`([^`]+)`/g,
    '<code class="bg-[#EAE4D9] border border-[#D6CCB9] px-1.5 py-0.5 rounded font-mono text-xs text-[#232522]">$1</code>'
  );
  result = result.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" class="text-[#785B32] underline hover:text-[#232522] font-semibold transition-colors" target="_blank" rel="noopener noreferrer">$1</a>'
  );
  return result;
}

function parseMarkdownToHtml(markdown: string): string {
  if (!markdown) return '';
  const blocks = markdown.split(/\n\s*\n/);
  const parsedBlocks = blocks.map((block) => {
    const trimmed = block.trim();
    if (!trimmed) return '';
    if (/^<(h\d|p|div|ul|ol|li|section|blockquote|table)/i.test(trimmed)) {
      return parseInlineMarkdown(trimmed);
    }

    const lines = trimmed.split('\n');
    if (
      lines.length > 0 &&
      (lines[0].trim().startsWith('- ') ||
        lines[0].trim().startsWith('* ') ||
        lines[0].trim().startsWith('• ') ||
        /^\d+\.\s/.test(lines[0].trim()))
    ) {
      const isNum = /^\d+\.\s/.test(lines[0].trim());
      const listItems = lines
        .map((line) => {
          const lineTrimmed = line.trim();
          let content = lineTrimmed;
          if (
            lineTrimmed.startsWith('- ') ||
            lineTrimmed.startsWith('* ') ||
            lineTrimmed.startsWith('• ')
          ) {
            content = lineTrimmed.substring(2).trim();
          } else {
            const match = lineTrimmed.match(/^\d+\.\s(.*)/);
            content = match ? match[1].trim() : lineTrimmed;
          }
          return `<li class="text-[#54524C] text-sm list-inside list-item py-0.5">${parseInlineMarkdown(content)}</li>`;
        })
        .join('\n');

      if (isNum) {
        return `<ol class="list-decimal pl-5 my-3 space-y-1 text-[#54524C] text-sm">${listItems}</ol>`;
      }
      return `<ul class="list-disc pl-5 my-3 space-y-1 text-[#54524C] text-sm">${listItems}</ul>`;
    }

    if (trimmed.startsWith('# ')) {
      return `<h2 class="text-2xl font-sans font-semibold text-[#232522] mt-5 mb-2">${parseInlineMarkdown(trimmed.substring(2))}</h2>`;
    }
    if (trimmed.startsWith('## ')) {
      return `<h3 class="text-xl font-sans font-semibold text-[#232522] mt-4 mb-2">${parseInlineMarkdown(trimmed.substring(3))}</h3>`;
    }
    if (trimmed.startsWith('### ')) {
      return `<h4 class="text-lg font-sans font-semibold text-[#232522] mt-3 mb-2">${parseInlineMarkdown(trimmed.substring(4))}</h4>`;
    }
    if (trimmed.startsWith('#### ')) {
      return `<h4 class="text-base font-sans font-semibold text-[#232522] mt-3 mb-2">${parseInlineMarkdown(trimmed.substring(5))}</h4>`;
    }

    return `<p class="my-2.5 text-[#54524C] text-sm md:text-base leading-relaxed">${parseInlineMarkdown(trimmed)}</p>`;
  });

  return parsedBlocks.filter((b) => b !== '').join('\n');
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { customerProfile, addWishlistItem, removeWishlistItem } = useCustomerAuth();
  const { inventoryLevels } = useInventory();
  const { inventoryManagementEnabled } = useStoreSettings();

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'warranty' | 'reviews'>('desc');
  const [wishlistNotice, setWishlistNotice] = useState<string | null>(null);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [addedQuoteNotice, setAddedQuoteNotice] = useState(false);

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product && product.options && product.options.length > 0) {
      const defaults: Record<string, string> = {};
      product.options.forEach((opt) => {
        if (opt.values && opt.values.length > 0) {
          defaults[opt.name] = opt.values[0];
        }
      });
      setSelectedOptions(defaults);
    } else {
      setSelectedOptions({});
    }
  }, [product]);

  const selectedVariant = useMemo(() => {
    if (!product || !product.variants || product.variants.length === 0) return null;
    return (
      product.variants.find((v) =>
        Object.entries(selectedOptions).every(([key, value]) => v.options[key] === value)
      ) ||
      product.variants[0] ||
      null
    );
  }, [product, selectedOptions]);

  const activeLevel = useMemo(() => {
    if (!product) return null;
    return inventoryLevels.find((lvl) => {
      if (selectedVariant) {
        return lvl.productId === product.id && lvl.variantId === selectedVariant.id;
      }
      return lvl.productId === product.id && !lvl.variantId;
    });
  }, [inventoryLevels, product, selectedVariant]);

  const isOutOfStock = useMemo(() => {
    if (!product) return true;
    if (!inventoryManagementEnabled) return false;
    if (activeLevel) {
      if (activeLevel.isTracked === false) return false;
      return (activeLevel.quantityAvailable ?? 0) <= 0;
    }
    if (product.productType === 'variable' && product.variants && product.variants.length > 0) {
      if (selectedVariant) {
        return selectedVariant.inventory !== undefined && selectedVariant.inventory <= 0;
      }
      return !product.variants.some((v: any) => (v.inventory || 0) > 0);
    }
    if (product.inventory !== undefined && product.inventory > 0) {
      return false;
    }
    return !product.inStock;
  }, [product, activeLevel, selectedVariant, inventoryManagementEnabled]);

  const priceToDisplay = useMemo(() => {
    if (selectedVariant) return selectedVariant.price;
    return product?.price || 0;
  }, [product, selectedVariant]);

  useEffect(() => {
    if (!inventoryManagementEnabled) {
      if (quantity < 1) setQuantity(1);
      return;
    }
    if (activeLevel) {
      const maxQty = activeLevel.quantityAvailable ?? 50;
      if (maxQty === 0) {
        setQuantity(0);
      } else if (quantity > maxQty) {
        setQuantity(maxQty);
      } else if (quantity < 1) {
        setQuantity(1);
      }
    }
  }, [activeLevel, quantity, inventoryManagementEnabled]);

  const isWishlisted = useMemo(() => {
    return customerProfile?.wishlist?.includes(id || '') || false;
  }, [customerProfile?.wishlist, id]);

  const [activeImgUrl, setActiveImgUrl] = useState(product?.imageUrl || '');

  useEffect(() => {
    if (product) {
      setActiveImgUrl(product.imageUrl);
    }
  }, [product]);

  const galleryImagesToDisplay = useMemo(() => {
    if (product?.images && product.images.length > 0) {
      return product.images;
    }
    if (product?.imageUrl) {
      return [{ id: '1', url: product.imageUrl, isPrimary: true }];
    }
    return [];
  }, [product]);

  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (!product) return;
    const q = query(collection(db, 'product_reviews'), where('productId', '==', product.id));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() });
        });
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setReviews(list);
      },
      (error) => {
        console.error('Error loading product reviews:', error);
      }
    );

    return () => unsubscribe();
  }, [product]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    return parseFloat((sum / reviews.length).toFixed(1));
  }, [reviews]);

  const totalReviewsCount = reviews.length;

  const ratingCounts = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const rating = Math.round(r.rating) as 5 | 4 | 3 | 2 | 1;
      if (counts[rating] !== undefined) {
        counts[rating]++;
      }
    });
    return counts;
  }, [reviews]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (!reviewComment.trim()) {
      setReviewError('Please include some product feedback comments.');
      return;
    }

    setIsSubmittingReview(true);
    setReviewError('');
    try {
      const reviewer =
        reviewName.trim() ||
        (customerProfile
          ? `${customerProfile.firstName} ${customerProfile.lastName}`
          : 'Guest User');

      const auditResult = auditAndSanitizeReview(reviewComment.trim());
      if (auditResult.sanitization_action === 'Reject_Entirely') {
        setReviewError(
          'Review block flagged: Content contains prohibited code or potential injection commands.'
        );
        setIsSubmittingReview(false);
        return;
      }

      await addDoc(collection(db, 'product_reviews'), {
        productId: product.id,
        productName: product.name,
        rating: Number(reviewRating),
        comment: auditResult.clean_text,
        reviewerName: reviewer,
        createdAt: new Date().toISOString(),
        verifiedPurchase: !!customerProfile,
      });

      setReviewSuccess(true);
      setReviewComment('');
      setReviewName('');
      setReviewRating(5);
      setTimeout(() => setReviewSuccess(false), 5000);
    } catch (err) {
      console.error('Failed to post customer review:', err);
      setReviewError('Failed to submit review. Please try again.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleWishlistClick = async () => {
    if (!product) return;
    if (!customerProfile) {
      navigate(`/account?wishlist_add_redirect=${product.id}`);
      return;
    }
    try {
      if (isWishlisted) {
        await removeWishlistItem(product.id);
      } else {
        await addWishlistItem(product.id);
      }
    } catch {
      setWishlistNotice('Unable to update your saved wishlist right now.');
    }
  };

  useEffect(() => {
    if (product) {
      if (typeof (window as any).logCustomTelemetry === 'function') {
        (window as any).logCustomTelemetry('view_item', {
          item_id: product.id,
          item_name: product.name,
          price: priceToDisplay,
          category: product.tags?.[0] || 'General',
        });
      }
    }
  }, [product, priceToDisplay]);

  const handleAddToCart = () => {
    if (!product) return;
    let productToCart = { ...product };
    if (selectedVariant) {
      productToCart = {
        ...product,
        id: `${product.id}_${selectedVariant.id}`,
        name: `${product.name} - ${selectedVariant.title}`,
        price: selectedVariant.price,
        imageUrl: product.imageUrl,
        inventory: selectedVariant.inventory,
        inStock: selectedVariant.inventory > 0,
        originalProductId: product.id,
        variantId: selectedVariant.id,
      } as any;
    }

    addToCart(productToCart, quantity || 1);
    if (!inventoryManagementEnabled) {
      setAddedQuoteNotice(true);
    }

    if (typeof (window as any).logCustomTelemetry === 'function') {
      (window as any).logCustomTelemetry('add_to_cart', {
        item_id: productToCart.id,
        item_name: productToCart.name,
        price: productToCart.price,
        category: productToCart.tags?.[0] || 'General',
        quantity: quantity || 1,
      });
    }
  };

  const handleBuyNow = () => {
    if (!product) return;
    let productToCart = { ...product };
    if (selectedVariant) {
      productToCart = {
        ...product,
        id: `${product.id}_${selectedVariant.id}`,
        name: `${product.name} - ${selectedVariant.title}`,
        price: selectedVariant.price,
        imageUrl: product.imageUrl,
        inventory: selectedVariant.inventory,
        inStock: selectedVariant.inventory > 0,
        originalProductId: product.id,
        variantId: selectedVariant.id,
      } as any;
    }

    addToCart(productToCart, quantity || 1);

    if (typeof (window as any).logCustomTelemetry === 'function') {
      (window as any).logCustomTelemetry('add_to_cart', {
        item_id: productToCart.id,
        item_name: productToCart.name,
        price: productToCart.price,
        category: productToCart.tags?.[0] || 'General',
        quantity: quantity || 1,
      });
    }

    navigate('/checkout');
  };

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#F7F4ED] px-4">
        <SEO
          title="Product Not Found"
          description="The requested solar product could not be found. Browse Essential Solar Jamaica's equipment catalogue."
          noindex
        />
        <h1 className="font-sans font-semibold text-2xl text-[#232522] mb-4">
          Product Not Found
        </h1>
        <Link to="/shop" className="es-btn-primary px-6 py-3 rounded-md text-sm">
          Return to Shop
        </Link>
      </div>
    );
  }

  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.tags?.some((t) => product.tags?.includes(t)) || p.brand === product.brand)
    )
    .slice(0, 4);

  const productSchema = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const productUrl = `${origin}/product/${product.id}`;
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      image: product.imageUrl,
      description: product.description,
      sku: product.id,
      url: productUrl,
      brand: {
        '@type': 'Brand',
        name: product.brand || 'Essential Solar',
      },
      offers: {
        '@type': 'Offer',
        url: productUrl,
        priceCurrency: 'JMD',
        price: product.price,
        availability: product.inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
      },
    };
  }, [product]);

  return (
    <div className="bg-[#EAE4D9] min-h-screen pb-24">
      <SEO
        title={product.name}
        description={product.description}
        canonicalPath={`/product/${product.id}`}
        ogType="product"
        ogImage={product.imageUrl || '/og-preview.jpg'}
        schema={productSchema}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs font-medium text-[#54524C] mb-8 overflow-x-auto whitespace-nowrap pb-3 border-b border-[#D6CCB9]">
          <Link to="/" className="hover:text-[#232522] transition-colors">
            Home
          </Link>
          <ChevronRight size={14} />
          <Link to="/shop" className="hover:text-[#232522] transition-colors">
            Shop
          </Link>
          <ChevronRight size={14} />
          {product.tags && product.tags.length > 0 ? (
            <Link
              to={`/shop?collection=${product.tags[0].toLowerCase().replace(/\s+/g, '-')}`}
              className="hover:text-[#232522] transition-colors uppercase tracking-[0.08em]"
            >
              {product.tags[0]}
            </Link>
          ) : (
            <span className="uppercase tracking-[0.08em]">General</span>
          )}
          <ChevronRight size={14} />
          <span className="text-[#232522] font-semibold truncate">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
          {/* Gallery */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="aspect-square bg-[#F7F4ED] rounded-lg overflow-hidden border border-[#D6CCB9] flex items-center justify-center p-6"
            >
              {activeImgUrl || product.imageUrl ? (
                <img
                  src={activeImgUrl || product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full rounded-md bg-[#EAE4D9] border border-[#D6CCB9] flex flex-col items-center justify-center text-[#54524C] p-8 text-center">
                  <div className="w-20 h-20 rounded-md bg-[#F7F4ED] border border-[#D6CCB9] flex items-center justify-center mb-4 text-[#785B32]">
                    <Sun size={40} />
                  </div>
                  <p className="text-sm font-semibold uppercase tracking-[0.10em] text-[#232522]">
                    Product Image Coming Soon
                  </p>
                  <p className="text-xs text-[#54524C] mt-1 max-w-xs">
                    All technical specifications and pricing details are ready below.
                  </p>
                </div>
              )}
            </motion.div>
            {galleryImagesToDisplay.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {galleryImagesToDisplay.map((img: any, idx: number) => {
                  const isSelected = (activeImgUrl || product.imageUrl) === img.url;
                  return (
                    <button
                      type="button"
                      key={img.id || idx}
                      onClick={() => setActiveImgUrl(img.url)}
                      className={cn(
                        'aspect-square rounded-md overflow-hidden border transition-colors cursor-pointer bg-[#F7F4ED] p-1.5 flex items-center justify-center',
                        isSelected
                          ? 'border-[#232522] ring-2 ring-[#232522]/20'
                          : 'border-[#D6CCB9] hover:border-[#232522]/50'
                      )}
                    >
                      <img
                        src={img.thumbnailUrl || img.url}
                        alt={`View ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="mb-6 pb-6 border-b border-[#D6CCB9]">
              <div className="flex flex-wrap gap-2 mb-3">
                {product.tags &&
                  product.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[#785B32] font-medium uppercase text-[11px] tracking-[0.10em] py-1 px-2.5 bg-[#F7F4ED] border border-[#D6CCB9] rounded"
                    >
                      {t}
                    </span>
                  ))}
              </div>
              <h1 className="font-sans font-semibold text-3xl md:text-4xl lg:text-[44px] text-[#232522] tracking-[-0.02em] mb-4 leading-[1.1]">
                {product.name}
              </h1>
              {totalReviewsCount > 0 && (
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={cn(
                          'fill-current',
                          i < Math.round(averageRating) ? 'text-[#785B32]' : 'text-[#D6CCB9]'
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-[#232522] font-semibold text-sm ml-1 tabular-nums">
                    {averageRating} out of 5
                  </span>
                  <span className="text-[#54524C] text-sm ml-1">
                    ({totalReviewsCount} {totalReviewsCount === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
              )}
              <div>
                <span className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#54524C] block mb-1">
                  {inventoryManagementEnabled ? 'Price' : 'Est. Price'}
                </span>
                <p className="font-sans font-semibold text-3xl md:text-4xl text-[#232522] tabular-nums tracking-tight">
                  J${priceToDisplay.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Live Options & Variants Selection */}
            {product.options && product.options.length > 0 && (
              <div className="mb-6 space-y-4 bg-[#F7F4ED] p-5 rounded-lg border border-[#D6CCB9]">
                <h2 className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#6B502B] flex items-center gap-2">
                  <Package size={14} className="text-[#6B502B]" /> Select Options
                </h2>
                {product.options.map((opt) => (
                  <div key={opt.name} className="space-y-2">
                    <span className="text-xs font-semibold text-[#232522] block">{opt.name}:</span>
                    <div className="flex flex-wrap gap-2">
                      {opt.values.map((val) => {
                        const isSelected = selectedOptions[opt.name] === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() =>
                              setSelectedOptions((prev) => ({ ...prev, [opt.name]: val }))
                            }
                            className={cn(
                              'px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer',
                              isSelected
                                ? 'bg-[#232522] border-[#232522] text-[#F7F4ED]'
                                : 'bg-[#EAE4D9]/70 border-[#D6CCB9] text-[#232522] hover:border-[#232522]'
                            )}
                          >
                            {val}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Config & Add to Cart */}
            <div className="bg-[#F7F4ED] p-6 rounded-lg border border-[#D6CCB9] mb-7">
              {wishlistNotice && (
                <div className="mb-4 p-3 rounded-md bg-[#A63A32]/10 border border-[#A63A32]/30 text-[#A63A32] text-xs font-medium">
                  {wishlistNotice}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <div className="flex items-center justify-between bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md overflow-hidden">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={
                      inventoryManagementEnabled && activeLevel
                        ? activeLevel.quantityAvailable <= 0
                        : quantity <= 1
                    }
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-3 hover:bg-[#F7F4ED] transition-colors text-lg font-semibold text-[#232522] disabled:opacity-35 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-semibold text-base text-[#232522] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={
                      inventoryManagementEnabled && activeLevel
                        ? quantity >= activeLevel.quantityAvailable
                        : false
                    }
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-3 hover:bg-[#F7F4ED] transition-colors text-lg font-semibold text-[#232522] disabled:opacity-35 cursor-pointer"
                  >
                    +
                  </button>
                </div>

                {inventoryManagementEnabled ? (
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={handleAddToCart}
                    className={cn(
                      'flex-1 h-12 rounded-md font-medium text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer',
                      isOutOfStock
                        ? 'bg-[#EAE4D9] border border-[#D6CCB9] text-[#54524C] cursor-not-allowed'
                        : 'bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED]'
                    )}
                  >
                    <ShoppingCart size={18} />
                    <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex-1 h-12 rounded-md font-medium text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED]"
                  >
                    <FileText size={18} />
                    <span>Request a Quote</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleWishlistClick}
                  aria-label={isWishlisted ? 'Remove from saved items' : 'Add to saved list'}
                  className={cn(
                    'h-12 w-12 rounded-md border transition-colors flex items-center justify-center cursor-pointer shrink-0',
                    isWishlisted
                      ? 'bg-[#A63A32]/10 text-[#A63A32] border-[#A63A32]/30 hover:bg-[#A63A32]/15'
                      : 'bg-[#EAE4D9]/65 text-[#54524C] border-[#D6CCB9] hover:text-[#A63A32] hover:bg-[#A63A32]/10'
                  )}
                  title={isWishlisted ? 'Remove from bookmarked items' : 'Add to saved list'}
                >
                  <Heart size={18} className={isWishlisted ? 'fill-[#A63A32] text-[#A63A32]' : ''} />
                </button>
              </div>

              {!inventoryManagementEnabled && addedQuoteNotice && (
                <div className="mt-3 p-3.5 rounded-md bg-[#EAE4D9] border border-[#232522]/25 flex flex-wrap items-center justify-between gap-2 text-xs text-[#232522]">
                  <span className="font-semibold">Added to your quote request.</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      to="/cart"
                      className="font-semibold text-[#54524C] hover:text-[#232522] underline"
                    >
                      View list
                    </Link>
                    <Link
                      to="/checkout"
                      className="font-semibold text-[#785B32] hover:text-[#232522] underline"
                    >
                      Complete Quote Request →
                    </Link>
                  </div>
                </div>
              )}

              {inventoryManagementEnabled ? (
                <>
                  <button
                    type="button"
                    id="btn-quick-checkout"
                    disabled={isOutOfStock}
                    onClick={handleBuyNow}
                    className={cn(
                      'w-full mt-3 h-11 text-sm font-medium rounded-md flex items-center justify-center gap-2 cursor-pointer bg-[#785B32] hover:bg-[#5E4726] text-[#F7F4ED] transition-colors',
                      isOutOfStock ? 'hidden' : ''
                    )}
                  >
                    <CheckCircle size={17} />
                    <span>Buy It Now (Express Checkout)</span>
                  </button>
                  <a
                    href={buildWhatsAppUrl(`Interested in ${product.name}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="es-btn-secondary w-full mt-3 flex items-center justify-center gap-2 py-2.5 rounded-md text-xs"
                  >
                    <MessageSquare size={15} className="text-[#785B32]" />
                    <span>WhatsApp Inquiry</span>
                  </a>
                </>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                  <button
                    type="button"
                    id="btn-product-inquiry"
                    onClick={() => setIsInquiryOpen(true)}
                    className="es-btn-secondary w-full h-10 px-3 rounded-md text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare size={15} className="text-[#785B32]" />
                    <span>Send Product Inquiry</span>
                  </button>
                  <a
                    href={buildWhatsAppUrl(`Interested in ${product.name}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="es-btn-secondary w-full h-10 px-3 rounded-md text-xs flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare size={15} className="text-[#785B32]" />
                    <span>WhatsApp Inquiry</span>
                  </a>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-9">
              <div className="flex items-center gap-3 p-4 bg-[#F7F4ED] rounded-lg border border-[#D6CCB9]">
                <ShieldCheck className="text-[#785B32] shrink-0" size={20} />
                <div>
                  <span className="text-sm font-semibold text-[#232522] block leading-tight">
                    2-Year Warranty
                  </span>
                  <span className="text-[11px] text-[#54524C]">Manufacturer &amp; local support</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-[#F7F4ED] rounded-lg border border-[#D6CCB9]">
                <Truck className="text-[#785B32] shrink-0" size={20} />
                <div>
                  <span className="text-sm font-semibold text-[#232522] block leading-tight">
                    Islandwide Delivery Available
                  </span>
                  <span className="text-[11px] text-[#54524C]">Quoted separately by parish</span>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-[#D6CCB9] mb-6 flex gap-6 overflow-x-auto whitespace-nowrap">
              {(['desc', 'warranty', 'reviews'] as const).map((tab) => (
                <button
                  type="button"
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'pb-3.5 text-xs font-semibold uppercase tracking-[0.08em] transition-colors relative cursor-pointer',
                    activeTab === tab ? 'text-[#232522]' : 'text-[#54524C] hover:text-[#232522]'
                  )}
                >
                  {tab === 'desc'
                    ? 'Description'
                    : tab === 'warranty'
                    ? 'Warranty'
                    : `Reviews (${totalReviewsCount})`}
                  {activeTab === tab && (
                    <motion.div
                      layoutId="tab-underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#785B32]"
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="min-h-[150px]">
              {activeTab === 'desc' && (
                <div className="space-y-6">
                  {product.description ? (
                    <div
                      className="text-[#54524C] text-sm md:text-base leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: parseMarkdownToHtml(product.description),
                      }}
                    />
                  ) : (
                    <p className="text-[#54524C] italic text-sm">
                      No description available for this product.
                    </p>
                  )}

                  {product.specifications && Object.keys(product.specifications).length > 0 && (
                    <div className="bg-[#F7F4ED] rounded-lg border border-[#D6CCB9] overflow-hidden">
                      <div className="px-4 py-3 bg-[#EAE4D9] border-b border-[#D6CCB9]">
                        <h2 className="font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#6B502B]">
                          Technical Specifications
                        </h2>
                      </div>
                      <dl className="divide-y divide-[#D6CCB9]">
                        {Object.entries(product.specifications).map(([specKey, specVal]) => (
                          <div
                            key={specKey}
                            className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-4 py-3 text-sm"
                          >
                            <dt className="font-semibold text-[#54524C]">{specKey}</dt>
                            <dd className="sm:col-span-2 font-medium text-[#232522]">{specVal}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'warranty' && (
                <p className="text-[#54524C] text-sm md:text-base leading-relaxed">
                  Essential Solar Jamaica provides a standard 2-year manufacturer warranty on all
                  electrical components. Solar panels carry a 25-year performance warranty. Our
                  local support team is available for any technical troubleshooting needs.
                </p>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#F7F4ED] p-6 rounded-lg border border-[#D6CCB9]">
                    <div>
                      <h2 className="font-sans font-semibold text-[#232522] text-lg mb-2">
                        Customer Feedback
                      </h2>
                      <div className="flex items-baseline gap-2 mb-2">
                        <span className="font-bodoni font-semibold tabular-nums text-4xl text-[#232522]">
                          {averageRating}
                        </span>
                        <span className="text-sm font-medium text-[#54524C]">out of 5</span>
                      </div>
                      <div className="flex mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={cn(
                              'fill-current',
                              i < Math.round(averageRating) ? 'text-[#785B32]' : 'text-[#D6CCB9]'
                            )}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-[#54524C]">
                        Based on {totalReviewsCount} customer evaluations.
                      </p>
                    </div>

                    <div className="space-y-2">
                      {[5, 4, 3, 2, 1].map((stars) => {
                        const count = ratingCounts[stars as 5 | 4 | 3 | 2 | 1] || 0;
                        const percentage =
                          totalReviewsCount > 0 ? (count / totalReviewsCount) * 100 : 0;
                        return (
                          <div
                            key={stars}
                            className="flex items-center gap-2 text-xs font-medium text-[#54524C] tabular-nums"
                          >
                            <span className="w-12 whitespace-nowrap">{stars} Stars</span>
                            <div className="flex-1 h-2 bg-[#EAE4D9] border border-[#D6CCB9] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#785B32] rounded-full"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="w-8 text-right">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {reviewSuccess && (
                    <div className="p-4 bg-[#2F5D46]/10 border border-[#2F5D46]/30 text-[#2F5D46] text-sm font-semibold rounded-md flex items-center gap-2">
                      <CheckCircle size={16} className="text-[#2F5D46]" /> Thank you! Your product
                      review has been published.
                    </div>
                  )}
                  {reviewError && (
                    <div className="p-4 bg-[#A63A32]/10 border border-[#A63A32]/30 text-[#A63A32] text-sm font-medium rounded-md flex items-center gap-2">
                      <AlertTriangle size={16} /> {reviewError}
                    </div>
                  )}

                  <form
                    onSubmit={handleSubmitReview}
                    className="bg-[#F7F4ED] p-6 rounded-lg border border-[#D6CCB9] space-y-4"
                  >
                    <h3 className="font-sans font-semibold text-[#232522] text-lg">
                      Share your experience
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="review-name"
                          className="text-xs font-semibold text-[#232522] block"
                        >
                          Your Name (Optional)
                        </label>
                        <input
                          id="review-name"
                          type="text"
                          value={reviewName}
                          onChange={(e) => setReviewName(e.target.value)}
                          placeholder={
                            customerProfile
                              ? `${customerProfile.firstName} ${customerProfile.lastName}`
                              : 'Enter your name'
                          }
                          className="w-full bg-[#EAE4D9]/65 border border-[#D6CCB9] focus:bg-[#F7F4ED] focus:border-[#232522] text-[#232522] text-sm py-2.5 px-3.5 rounded-md outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="review-rating"
                          className="text-xs font-semibold text-[#232522] block"
                        >
                          Product Rating
                        </label>
                        <select
                          id="review-rating"
                          value={reviewRating}
                          onChange={(e) => setReviewRating(Number(e.target.value))}
                          className="w-full bg-[#EAE4D9]/65 border border-[#D6CCB9] focus:bg-[#F7F4ED] focus:border-[#232522] text-[#232522] text-sm py-2.5 px-3.5 rounded-md outline-none cursor-pointer"
                        >
                          <option value="5">Excellent (5 Stars)</option>
                          <option value="4">Great (4 Stars)</option>
                          <option value="3">Good (3 Stars)</option>
                          <option value="2">Fair (2 Stars)</option>
                          <option value="1">Poor (1 Star)</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="review-comment"
                        className="text-xs font-semibold text-[#232522] block"
                      >
                        Review Comments
                      </label>
                      <textarea
                        id="review-comment"
                        rows={3}
                        required
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share how this system performs for your home or business..."
                        className="w-full bg-[#EAE4D9]/65 border border-[#D6CCB9] focus:bg-[#F7F4ED] focus:border-[#232522] text-[#232522] text-sm py-2.5 px-3.5 rounded-md outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="es-btn-primary px-6 py-3 rounded-md text-sm cursor-pointer disabled:opacity-60"
                    >
                      {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>

                  <div className="space-y-4">
                    <h3 className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#4A4842]">
                      {totalReviewsCount} Customer Appraisals
                    </h3>
                    <div className="divide-y divide-[#D6CCB9] bg-[#F7F4ED] rounded-lg border border-[#D6CCB9] px-6">
                      {reviews.length === 0 ? (
                        <div className="py-10 text-center text-[#54524C] text-sm">
                          No reviews yet. Be the first to share your feedback for this product.
                        </div>
                      ) : (
                        reviews.map((r: any) => (
                          <div key={r.id} className="py-5 space-y-2">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <span className="font-semibold text-[#232522] text-sm">
                                {r.reviewerName || 'Customer'}
                              </span>
                              <span className="text-xs text-[#54524C] font-mono">
                                {new Date(r.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <div className="flex">
                                {[...Array(5)].map((_, idx) => (
                                  <Star
                                    key={idx}
                                    size={13}
                                    className={cn(
                                      'fill-current',
                                      idx < r.rating ? 'text-[#785B32]' : 'text-[#D6CCB9]'
                                    )}
                                  />
                                ))}
                              </div>
                              {r.verifiedPurchase && (
                                <span className="inline-flex items-center gap-1 bg-[#EAE4D9] text-[#2F5D46] text-[10px] font-semibold uppercase tracking-[0.06em] px-2 py-0.5 rounded border border-[#D6CCB9]">
                                  <CheckCircle size={10} className="text-[#2F5D46]" /> Verified
                                  Purchase
                                </span>
                              )}
                            </div>

                            <p className="text-[#54524C] text-sm leading-relaxed whitespace-pre-line">
                              {r.comment}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#D6CCB9]">
            <h2 className="font-sans font-semibold text-2xl md:text-3xl text-[#232522] tracking-[-0.02em] mb-8">
              Related equipment
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <RelatedProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      <ProductInquiryModal
        product={product}
        isOpen={isInquiryOpen}
        onClose={() => setIsInquiryOpen(false)}
        defaultQuantity={quantity}
        variantTitle={selectedVariant?.title}
      />
    </div>
  );
}

const RelatedProductCard: React.FC<{ product: any }> = ({ product }) => {
  return (
    <Link
      to={`/product/${product.id}`}
      className="group block bg-[#F7F4ED] p-4 rounded-lg border border-[#D6CCB9] hover:border-[#232522]/45 transition-all"
    >
      <div className="aspect-square rounded-md overflow-hidden mb-3.5 bg-[#EAE4D9]/55 border border-[#D6CCB9] flex items-center justify-center">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <Sun size={30} className="text-[#785B32]" />
        )}
      </div>
      <h3 className="font-sans font-semibold text-[#232522] group-hover:text-[#785B32] transition-colors truncate">
        {product.name}
      </h3>
      <p className="font-bodoni font-semibold text-[#232522] text-base mt-1 tabular-nums">
        J${product.price.toLocaleString()}
      </p>
    </Link>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
