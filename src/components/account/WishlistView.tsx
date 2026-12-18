import { useState } from 'react';
import { Heart, ShoppingBag, Eye, Trash2, Share2, Package } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../context/ProductContext';

interface WishlistViewProps {
  wishlistIds: string[];
  onRemoveItem: (productId: string) => void;
  onViewProduct: (productId: string) => void;
}

export default function WishlistView({ wishlistIds, onRemoveItem, onViewProduct }: WishlistViewProps) {
  const { addToCart } = useCart();
  const { products } = useProducts();
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  // Filter full products list
  const savedProducts = products.filter(p => wishlistIds?.includes(p.id));

  const handleAddToCart = (product: Product) => {
    addToCart(product, 1);

    const toastDiv = document.createElement('div');
    toastDiv.className = 'fixed bottom-5 left-5 z-[200] bg-[#232522] text-[#F7F4ED] py-3 px-5 rounded-md shadow-xl border border-[#B7A486]/50 flex items-center gap-2 text-xs font-semibold font-sans';
    toastDiv.textContent = `Added ${product.name} to cart`;
    document.body.appendChild(toastDiv);
    setTimeout(() => {
      if (toastDiv.parentNode) toastDiv.parentNode.removeChild(toastDiv);
    }, 2500);
  };

  const handleShareWishlist = () => {
    const url = `${window.location.origin}/account?wishlist=${wishlistIds.join(',')}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedShareLink(true);
      setTimeout(() => setCopiedShareLink(false), 2000);
    }).catch(() => {});
  };

  if (!wishlistIds || wishlistIds.length === 0) {
    return (
      <div className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-12 text-center">
        <div className="w-14 h-14 bg-[#EAE4D9]/65 text-[#785B32] mx-auto rounded-lg flex items-center justify-center mb-4 border border-[#D6CCB9]">
          <Heart size={24} />
        </div>
        <h3 className="font-sans font-semibold tracking-tight text-xl text-[#232522]">
          Your wishlist is currently empty
        </h3>
        <p className="text-sm text-[#54524C] mt-2 max-w-sm mx-auto leading-relaxed">
          Explore our solar energy storage, street lighting, and hybrid inverter catalogue to bookmark items for later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">

      {/* Header and top sharing bar */}
      <div className="flex flex-wrap justify-between items-center gap-4 pb-3 border-b border-[#D6CCB9]">
        <div>
          <h3 className="font-sans font-semibold tracking-tight text-xl text-[#232522] flex items-center gap-2">
            <Heart className="fill-[#785B32] text-[#785B32]" size={20} /> Saved Items
          </h3>
          <p className="text-xs text-[#54524C] mt-1">
            Bookmarked solar products you can revisit or add anytime
          </p>
        </div>

        <button
          onClick={handleShareWishlist}
          className="es-btn-secondary py-2 px-4 text-xs"
        >
          <Share2 size={14} />
          {copiedShareLink ? 'Copied to clipboard' : 'Share wishlist link'}
        </button>
      </div>

      {/* Grid of wishlisted items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {savedProducts.map((product) => (
          <div
            key={product.id}
            className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg overflow-hidden flex flex-col justify-between group transition-colors hover:border-[#232522]/40"
          >
            {/* Image box */}
            <div className="bg-[#EAE4D9]/55 p-6 flex justify-center items-center relative h-48 overflow-hidden border-b border-[#D6CCB9]">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Package size={40} className="text-[#54524C]/40" />
              )}
              <button
                onClick={() => onRemoveItem(product.id)}
                className="absolute top-3 right-3 p-2 bg-[#F7F4ED] hover:bg-[#A63A32]/10 text-[#54524C] hover:text-[#A63A32] rounded-md border border-[#D6CCB9] transition-colors cursor-pointer"
                title="Remove Item"
                aria-label={`Remove ${product.name} from wishlist`}
              >
                <Trash2 size={15} />
              </button>
            </div>

            {/* Meta details */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#785B32] tracking-[0.08em]">
                  {product.brand || 'Essential Solar'}
                </span>
                <h4 className="font-sans text-sm font-semibold text-[#232522] line-clamp-2 mt-1" title={product.name}>
                  {product.name}
                </h4>
                <p className="font-sans text-lg font-semibold tabular-nums text-[#232522] mt-2 tracking-tight">
                  JMD ${product.price?.toLocaleString()}
                </p>
              </div>

              {/* Lower action buttons */}
              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#D6CCB9]">
                <button
                  onClick={() => onViewProduct(product.id)}
                  className="es-btn-secondary py-2 px-3 text-xs"
                >
                  <Eye size={13} /> Details
                </button>
                <button
                  onClick={() => handleAddToCart(product)}
                  className="es-btn-primary py-2 px-3 text-xs"
                >
                  <ShoppingBag size={13} /> Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
