import React, { useState } from 'react';
import { Check, Heart, Plus, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { formatPrice, type Product } from '../types/shop.ts';
import { ProductMedia } from './ProductMedia.tsx';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const saved = isWishlisted(product.id);
  const inStock = product.stockCount > 0;
  const lowStock = product.stockCount > 0 && product.stockCount <= 5;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!inStock) return;
    const defaultSize = product.sizesJson[Math.min(2, product.sizesJson.length - 1)] || product.sizesJson[0];
    const defaultColor = product.colorsJson[0]?.name || 'Default';
    addToCart(product, defaultSize, defaultColor, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    void toggleWishlist(product.id);
  };

  return (
    <article
      onClick={() => navigate(`/product/${product.slug}`)}
      className="group cursor-pointer bg-white border border-[#E2DFD7] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 flex flex-col"
    >
      <div className="relative aspect-[4/3] bg-[#ECEAE3] overflow-hidden">
        <ProductMedia
          src={product.imagesJson[0] ?? ''}
          alt={`${product.name} — ${product.subtitle}`}
          accentHex={product.colorsJson[0]?.hex}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={saved ? `Remove ${product.name} from saved items` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-lg flex items-center justify-center border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] cursor-pointer ${
            saved
              ? 'bg-[#171715] text-white border-[#171715]'
              : 'bg-white/90 text-[#171715] border-[#E2DFD7] hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5D5B55]">
            <span className="truncate">
              {product.category} · {product.gender}
            </span>
            {product.badge && (
              <span className="font-medium text-[#1E40AF] whitespace-nowrap shrink-0">
                {product.badge}
              </span>
            )}
          </div>

          <h3 className="text-base font-semibold text-[#171715] leading-snug group-hover:text-[#1E40AF] transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-[#5D5B55] line-clamp-1">{product.subtitle}</p>
        </div>

        <div className="pt-2 border-t border-[#E2DFD7]/80 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-baseline gap-2">
              <span className="text-[15px] font-semibold text-[#171715] tabular-nums">
                {formatPrice(product.priceCents)}
              </span>
              {product.originalPriceCents && (
                <span className="text-xs text-[#5D5B55] line-through tabular-nums">
                  {formatPrice(product.originalPriceCents)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-[#5D5B55]">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#171715] text-[#171715]" aria-hidden="true" />
                {Number(product.ratingAvg).toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span className={inStock ? 'text-[#3F624D]' : 'text-red-700'}>
                {!inStock ? 'Sold Out' : lowStock ? `Only ${product.stockCount} left` : 'In Stock'}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[#E2DFD7] bg-[#F6F5F1] text-[#171715] hover:bg-[#171715] hover:text-white hover:border-[#171715] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] cursor-pointer"
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Added
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Quick Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
