import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { ShoppingCart, Eye, Heart, Star, Sun, FileText, MessageSquare, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { useStoreSettings } from '../context/StoreSettingsContext';
import { showToast } from '../lib/toast';
import ProductInquiryModal from './ProductInquiryModal';

interface ProductCardProps {
  product: Product;
  key?: React.Key;
}

function getCardSpecHighlights(product: Product): string[] {
  const specs = product.specifications;
  const highlights: string[] = [];

  if (specs && typeof specs === 'object') {
    const panel = specs['Solar Panel'] || '';
    const wattMatch = panel.match(/\b(\d+\s*W)\b/i);
    if (wattMatch) {
      highlights.push(`${wattMatch[1].replace(/\s+/g, ' ')} Panel`);
    }

    const power = specs['Power / Capacity'] || '';
    const ledMatch = power.match(/\b(\d+\s*×\s*\d+\s*LED|\d+\s*LED)\b/i);
    if (ledMatch) {
      highlights.push(ledMatch[1]);
    } else if (power) {
      const compactPower = power.split('(')[0].split(';')[0].trim();
      if (compactPower.length <= 28) highlights.push(compactPower);
    }

    const height = specs['Install Height'];
    if (height) {
      highlights.push(`Mount ${height}`);
    }

    const battery = specs['Battery'] || '';
    if (highlights.length < 2 && battery) {
      const battMatch = battery.match(/\b([\d,]+\s*(?:mAh|kWh|Wh))\b/i);
      if (battMatch) highlights.push(battMatch[1]);
    }
  }

  if (highlights.length === 0 && product.sku) {
    highlights.push(product.sku);
  }

  return highlights.slice(0, 3);
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { customerProfile, addWishlistItem, removeWishlistItem } = useCustomerAuth();
  const { inventoryManagementEnabled } = useStoreSettings();
  const navigate = useNavigate();
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [recentlyAdded, setRecentlyAdded] = useState(false);

  useEffect(() => {
    if (!recentlyAdded) return;
    const timer = setTimeout(() => setRecentlyAdded(false), 5000);
    return () => clearTimeout(timer);
  }, [recentlyAdded]);

  const isWishlisted = customerProfile?.wishlist?.includes(product.id) || false;
  const reviewCount = Number(product.reviews || 0);
  const specHighlights = React.useMemo(() => getCardSpecHighlights(product), [product]);

  const isOutOfStock = React.useMemo(() => {
    if (!inventoryManagementEnabled) return false;
    if (product.productType === 'variable' && product.variants && product.variants.length > 0) {
      const positiveVariantStock = product.variants.some((v: any) => (v.inventory || 0) > 0);
      if (positiveVariantStock) return false;
    } else if (product.inventory !== undefined && product.inventory > 0) {
      return false;
    }
    return !product.inStock;
  }, [product, inventoryManagementEnabled]);

  const handleAddAction = () => {
    addToCart(product);
    setRecentlyAdded(true);
    showToast(
      inventoryManagementEnabled
        ? 'Added to your cart'
        : 'Added to your quote request',
      'success'
    );
  };

  const handleWishlistClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!customerProfile) {
      navigate(`/account?wishlist_add_redirect=${product.id}`);
      return;
    }

    try {
      if (isWishlisted) {
        await removeWishlistItem(product.id);
        showToast(`Removed ${product.name} from saved items`, 'info');
      } else {
        await addWishlistItem(product.id);
        showToast(`Added ${product.name} to saved items`, 'success');
      }
    } catch (err) {
      console.error('Failed to update wishlist:', err);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="group bg-[#F7F4ED] rounded-lg overflow-hidden border border-[#D6CCB9] hover:border-[#785B32]/70 transition-all duration-300 flex flex-col h-full"
      >
        <div className="relative aspect-square overflow-hidden bg-white p-4 border-b border-[#D6CCB9]">
          <Link to={`/product/${product.id}`} className="block w-full h-full">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center rounded-md bg-[#F7F4ED] text-[#54524C] p-6 text-center border border-[#D6CCB9]">
                <div className="w-14 h-14 rounded-md bg-white border border-[#D6CCB9] flex items-center justify-center mb-3 text-[#785B32] group-hover:scale-105 transition-transform">
                  <Sun size={28} />
                </div>
                <span className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#54524C]">
                  Photo Coming Soon
                </span>
              </div>
            )}
          </Link>
          {product.isFeatured && (
            <span className="absolute top-3 left-3 bg-[#232522] text-[#F7F4ED] text-[10px] font-medium px-2.5 py-1 rounded uppercase tracking-[0.10em]">
              Featured
            </span>
          )}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-[#F7F4ED]/80 backdrop-blur-[2px] flex items-center justify-center">
              <span className="bg-[#232522] text-[#F7F4ED] font-semibold px-4 py-2 rounded-md text-xs uppercase tracking-[0.10em]">
                Out of Stock
              </span>
            </div>
          )}

          {/* Always visible on touch viewports; subtle on desktop until hover/focus */}
          <div
            className={cn(
              'absolute top-3 right-3 flex flex-col gap-2 transition-opacity duration-200',
              isWishlisted
                ? 'opacity-100'
                : 'opacity-100 md:opacity-80 md:group-hover:opacity-100 focus-within:opacity-100'
            )}
          >
            <Link
              to={`/product/${product.id}`}
              aria-label={`View ${product.name}`}
              className="w-9 h-9 bg-[#F7F4ED]/95 text-[#232522] border border-[#D6CCB9] rounded-md shadow-xs flex items-center justify-center hover:bg-[#232522] hover:text-[#F7F4ED] transition-colors"
            >
              <Eye size={16} />
            </Link>
            <button
              type="button"
              onClick={handleWishlistClick}
              aria-label={
                isWishlisted
                  ? `Remove ${product.name} from wishlist`
                  : `Add ${product.name} to wishlist`
              }
              className={cn(
                'w-9 h-9 rounded-md border shadow-xs flex items-center justify-center transition-colors cursor-pointer',
                isWishlisted
                  ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                  : 'bg-[#F7F4ED]/95 text-[#232522] border-[#D6CCB9] hover:bg-red-50 hover:text-red-700'
              )}
              title={isWishlisted ? 'Remove from bookmarked items' : 'Add to saved list'}
            >
              <Heart size={16} className={cn(isWishlisted && 'fill-red-700 text-red-700')} />
            </button>
          </div>
        </div>

        <div className="p-6 flex flex-col flex-1">
          <div className="mb-3">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] font-medium text-[#785B32] uppercase tracking-[0.10em]">
                {(product.tags && product.tags[0]) || product.brand || 'Solar Equipment'}
              </span>
              <div className="h-px flex-1 bg-[#D6CCB9]" />
            </div>
            <Link to={`/product/${product.id}`} className="block">
              <h3 className="font-semibold text-lg text-[#232522] line-clamp-2 group-hover:text-[#785B32] transition-colors leading-snug">
                {product.name}
              </h3>
            </Link>
            {specHighlights.length > 0 && (
              <p className="text-xs text-[#54524C] mt-1.5 font-medium truncate">
                {specHighlights.join(' · ')}
              </p>
            )}
          </div>

          {reviewCount > 0 && (
            <div className="flex items-center gap-1.5 mb-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={13}
                    className={cn(
                      'fill-current',
                      i < Math.round(product.rating || 0) ? 'text-[#785B32]' : 'text-[#D6CCB9]'
                    )}
                  />
                ))}
              </div>
              <span className="text-[11px] text-[#54524C] font-medium ml-1">
                ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          )}

          <div className="flex flex-col gap-3 mt-auto pt-4 border-t border-[#D6CCB9]">
            <div className="flex flex-col">
              <span className="text-[11px] text-[#54524C] font-medium uppercase tracking-[0.10em] mb-0.5">
                {inventoryManagementEnabled ? 'Price' : 'Est. Price'}
              </span>
              <span className="font-sans font-semibold text-xl leading-tight text-[#232522] tabular-nums tracking-tight">
                <span className="text-sm font-medium text-[#785B32] mr-1">J$</span>
                {Number(product.price || 0).toLocaleString()}
              </span>
            </div>

            {recentlyAdded ? (
              <Link
                to="/cart"
                className="w-full h-10 px-3 rounded-md bg-[#2F5D46] hover:bg-[#244A37] text-[#F7F4ED] flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Check size={15} />
                <span>
                  {inventoryManagementEnabled ? 'Added · View Cart' : 'Added · View Quote'}
                </span>
              </Link>
            ) : inventoryManagementEnabled ? (
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddAction}
                className={cn(
                  'w-full h-10 px-4 rounded-md transition-colors duration-200 flex items-center justify-center gap-2 text-xs font-medium cursor-pointer',
                  !isOutOfStock
                    ? 'bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED]'
                    : 'bg-[#EAE4D9] border border-[#D6CCB9] text-[#54524C] cursor-not-allowed'
                )}
                title="Add to Cart"
                aria-label={`Add ${product.name} to cart`}
              >
                <ShoppingCart size={15} />
                <span>Add to Cart</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsInquiryOpen(true)}
                  className="h-10 px-3 rounded-md border border-[#D6CCB9] bg-[#EAE4D9]/70 hover:border-[#232522] hover:bg-[#EAE4D9] text-[#232522] flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  title="Send Product Enquiry"
                  aria-label={`Enquire about ${product.name}`}
                >
                  <MessageSquare size={14} className="text-[#785B32]" />
                  <span>Enquire</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddAction}
                  className="h-10 px-3 rounded-md bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  title="Request a Quote"
                  aria-label={`Add ${product.name} to quote request`}
                >
                  <FileText size={14} />
                  <span>Quote</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <ProductInquiryModal
        product={product}
        isOpen={isInquiryOpen}
        onClose={() => setIsInquiryOpen(false)}
      />
    </>
  );
};

export default ProductCard;
