import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductMedia } from '../components/ProductMedia.tsx';
import { authFetch } from '../lib/firebase.ts';
import { formatPrice, type Product, type ProductReview } from '../types/shop.ts';

interface ProductDetailPageProps {
  slug: string;
}

const SIZE_GUIDE_ROWS = [
  { us: 'US 5', eu: '37.5', uk: '4.5', cm: '23.5 cm' },
  { us: 'US 6', eu: '38.5', uk: '5.5', cm: '24.1 cm' },
  { us: 'US 7', eu: '40', uk: '6', cm: '25.0 cm' },
  { us: 'US 8', eu: '41', uk: '7', cm: '26.0 cm' },
  { us: 'US 9', eu: '42.5', uk: '8', cm: '27.0 cm' },
  { us: 'US 10', eu: '44', uk: '9', cm: '27.9 cm' },
  { us: 'US 11', eu: '45', uk: '10', cm: '28.8 cm' },
  { us: 'US 12', eu: '46', uk: '11', cm: '29.7 cm' },
  { us: 'US 13', eu: '47.5', uk: '12', cm: '30.5 cm' },
];

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug }) => {
  const {
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
    recentSlugs,
    recordViewedSlug,
    user,
    showToast,
  } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Review Form State
  const [reviewName, setReviewName] = useState('');
  const [reviewContext, setReviewContext] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.displayName && !reviewName) {
      setReviewName(user.displayName);
    }
  }, [user, reviewName]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setActiveImageIdx(0);
    setQuantity(1);

    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (res.status === 404) throw new Error('Pair not found');
        if (!res.ok) throw new Error('Unable to load product details');
        return (await res.json()) as {
          product: Product;
          reviews: ProductReview[];
          related: Product[];
        };
      })
      .then((data) => {
        if (!active) return;
        setProduct(data.product);
        setReviews(data.reviews);
        setRelated(data.related);
        setSelectedSize(data.product.sizesJson[Math.min(2, data.product.sizesJson.length - 1)] || data.product.sizesJson[0] || '');
        setSelectedColor(data.product.colorsJson[0]?.name || '');
        recordViewedSlug(data.product.slug);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load product');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, recordViewedSlug]);

  useEffect(() => {
    const otherSlugs = recentSlugs.filter((s) => s !== slug);
    if (otherSlugs.length === 0) {
      setRecentlyViewed([]);
      return;
    }
    let active = true;
    fetch('/api/products')
      .then(async (res) => {
        if (!res.ok) return { products: [] as Product[] };
        return (await res.json()) as { products: Product[] };
      })
      .then((data) => {
        if (!active) return;
        const map = new Map(data.products.map((p) => [p.slug, p]));
        const ordered = otherSlugs
          .map((s) => map.get(s))
          .filter((p): p is Product => Boolean(p))
          .slice(0, 4);
        setRecentlyViewed(ordered);
      })
      .catch(() => {
        // ignore recently viewed network errors
      });
    return () => {
      active = false;
    };
  }, [recentSlugs, slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 aspect-[4/3] rounded-2xl bg-[#ECEAE3] animate-pulse" />
        <div className="lg:col-span-5 h-[520px] rounded-2xl bg-[#ECEAE3]/70 animate-pulse" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#171715]">
          {error || 'Product not found'}
        </h1>
        <p className="text-sm text-[#5D5B55]">
          This silhouette may have moved or sold out. Explore our current footwear collection.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] cursor-pointer"
        >
          Back to Collection
        </button>
      </div>
    );
  }

  const saved = isWishlisted(product.id);
  const inStock = product.stockCount > 0;
  const activeColorObj =
    product.colorsJson.find((c) => c.name === selectedColor) ?? product.colorsJson[0];

  const handleAddToCart = () => {
    if (!inStock || !selectedSize || !selectedColor) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const handleBuyNow = () => {
    if (!inStock || !selectedSize || !selectedColor) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);

    if (reviewName.trim().length < 2 || reviewTitle.trim().length < 3 || reviewComment.trim().length < 10) {
      setReviewError('Please enter your name, a concise headline, and at least 10 characters of feedback.');
      return;
    }

    setReviewSubmitting(true);
    try {
      const payload = JSON.stringify({
        authorName: reviewName.trim(),
        authorContext: reviewContext.trim() || `${selectedSize || 'Community'} · Fit Review`,
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
      });

      const res = user
        ? await authFetch(`/api/products/${encodeURIComponent(product.slug)}/reviews`, {
            method: 'POST',
            body: payload,
          })
        : await fetch(`/api/products/${encodeURIComponent(product.slug)}/reviews`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
          });

      const data = (await res.json()) as {
        review?: ProductReview;
        ratingAvg?: string;
        reviewCount?: number;
        error?: string;
      };

      if (!res.ok || !data.review) {
        throw new Error(data.error || 'Unable to submit review.');
      }

      setReviews((prev) => [data.review!, ...prev]);
      setProduct((prev) =>
        prev
          ? {
              ...prev,
              ratingAvg: data.ratingAvg ?? prev.ratingAvg,
              reviewCount: data.reviewCount ?? prev.reviewCount + 1,
            }
          : prev,
      );
      setReviewTitle('');
      setReviewComment('');
      showToast('Thank you — your review has been published');
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to post review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5D5B55] hover:text-[#171715] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Collection
        </button>
      </div>

      {/* Main Product Split: Gallery Left + Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Sticky Left Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E2DFD7] bg-[#ECEAE3]">
            <ProductMedia
              src={product.imagesJson[activeImageIdx] ?? product.imagesJson[0] ?? ''}
              alt={`${product.name} — view ${activeImageIdx + 1}`}
              accentHex={activeColorObj?.hex}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {product.imagesJson.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                aria-label={`View gallery image ${idx + 1}`}
                className={`aspect-[4/3] rounded-xl overflow-hidden border transition-all cursor-pointer ${
                  activeImageIdx === idx
                    ? 'border-[#1E40AF] ring-2 ring-[#1E40AF]/25'
                    : 'border-[#E2DFD7] opacity-80 hover:opacity-100'
                }`}
              >
                <ProductMedia
                  src={img}
                  alt={`${product.name} thumbnail ${idx + 1}`}
                  accentHex={activeColorObj?.hex}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Sticky Right Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5D5B55]">
              <span>
                {product.category} · {product.gender}
              </span>
              <span className={inStock ? 'text-[#3F624D] font-medium' : 'text-red-700 font-medium'}>
                {inStock ? `In Stock (${product.stockCount} available)` : 'Out of Stock'}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171715]">
              {product.name}
            </h1>
            <p className="text-sm text-[#5D5B55]">{product.subtitle}</p>

            <div className="pt-2 flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-[#171715] tabular-nums">
                  {formatPrice(product.priceCents)}
                </span>
                {product.originalPriceCents && (
                  <span className="text-sm text-[#5D5B55] line-through tabular-nums">
                    {formatPrice(product.originalPriceCents)}
                  </span>
                )}
              </div>

              <a
                href="#reviews-section"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171715] hover:text-[#1E40AF]"
              >
                <Star className="w-4 h-4 fill-[#171715]" aria-hidden="true" />
                <span className="tabular-nums">
                  {Number(product.ratingAvg).toFixed(1)} ({product.reviewCount})
                </span>
              </a>
            </div>
          </div>

          <p className="text-sm text-[#5D5B55] leading-relaxed border-t border-[#E2DFD7] pt-5">
            {product.description}
          </p>

          {/* Colorway Selection */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#171715]">Colorway</span>
              <span className="text-[#5D5B55]">{selectedColor}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {product.colorsJson.map((color) => {
                const active = color.name === selectedColor;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color.name)}
                    aria-label={`Select color ${color.name}`}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'border-[#171715] bg-[#F6F5F1] text-[#171715] ring-1 ring-[#171715]'
                        : 'border-[#E2DFD7] bg-white text-[#5D5B55] hover:border-[#171715]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selection + Size Guide */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#171715]">
                Select Size
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 font-medium text-[#1E40AF] hover:underline cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                Size Guide
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {product.sizesJson.map((sz) => {
                const active = sz === selectedSize;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`py-2.5 px-2 rounded-lg text-xs font-medium border tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#171715] text-white border-[#171715]'
                        : 'bg-white text-[#171715] border-[#E2DFD7] hover:border-[#171715]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E2DFD7] rounded-lg bg-[#F6F5F1]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-11 flex items-center justify-center text-[#171715] hover:bg-[#ECEAE3] rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stockCount || 1, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-11 flex items-center justify-center text-[#171715] hover:bg-[#ECEAE3] rounded-r-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="flex-1 min-h-[44px] px-5 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    Add to Bag
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void toggleWishlist(product.id)}
                aria-label={saved ? 'Remove from saved wishlist' : 'Save to wishlist'}
                className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                  saved
                    ? 'bg-[#171715] text-white border-[#171715]'
                    : 'bg-white text-[#171715] border-[#E2DFD7] hover:bg-[#ECEAE3]'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="w-full min-h-[44px] px-5 rounded-lg border border-[#171715] bg-transparent text-[#171715] text-sm font-semibold hover:bg-[#ECEAE3] disabled:opacity-40 transition-colors cursor-pointer"
            >
              Buy Now — Express Checkout
            </button>
          </div>
        </div>
      </div>

      {/* Product Specifications */}
      <section className="bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#171715]">
          Technical Specifications
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
          {product.specsJson.map((spec) => (
            <div key={spec.label} className="pb-3 border-b border-[#E2DFD7]">
              <dt className="text-xs uppercase tracking-wider text-[#5D5B55]">{spec.label}</dt>
              <dd className="text-sm font-medium text-[#171715] mt-1 tabular-nums">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Customer Ratings & Reviews */}
      <section id="reviews-section" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#5D5B55]">Community Feedback</p>
            <h2 className="font-display text-2xl font-bold text-[#171715] mt-1">
              Ratings & Reviews
            </h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="font-display text-4xl font-bold text-[#171715] tabular-nums">
                {Number(product.ratingAvg).toFixed(1)}
              </span>
              <div className="text-xs text-[#5D5B55]">
                <div className="flex items-center gap-1 text-[#171715]">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <p className="mt-1 tabular-nums">Based on {product.reviewCount} review(s)</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleReviewSubmit} className="space-y-3 pt-4 border-t border-[#E2DFD7]">
            <h3 className="text-sm font-semibold text-[#171715]">Write a Review</h3>

            <div>
              <label htmlFor="rev-name" className="block text-xs font-medium text-[#5D5B55] mb-1">
                Your Name
              </label>
              <input
                id="rev-name"
                type="text"
                required
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rev-rating" className="block text-xs font-medium text-[#5D5B55] mb-1">
                  Rating
                </label>
                <select
                  id="rev-rating"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                >
                  <option value={5}>5 Stars — Excellent</option>
                  <option value={4}>4 Stars — Very Good</option>
                  <option value={3}>3 Stars — Solid</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Needs Work</option>
                </select>
              </div>

              <div>
                <label htmlFor="rev-context" className="block text-xs font-medium text-[#5D5B55] mb-1">
                  Size / Wear Note
                </label>
                <input
                  id="rev-context"
                  type="text"
                  value={reviewContext}
                  onChange={(e) => setReviewContext(e.target.value)}
                  placeholder="e.g. US 9 · Daily Walk"
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rev-title" className="block text-xs font-medium text-[#5D5B55] mb-1">
                Review Headline
              </label>
              <input
                id="rev-title"
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Lightweight comfort all week"
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
              />
            </div>

            <div>
              <label htmlFor="rev-comment" className="block text-xs font-medium text-[#5D5B55] mb-1">
                Your Experience
              </label>
              <textarea
                id="rev-comment"
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share sizing accuracy, comfort, or build quality notes..."
                className="w-full p-3 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
              />
            </div>

            {reviewError && <p className="text-xs text-red-700">{reviewError}</p>}

            <button
              type="submit"
              disabled={reviewSubmitting}
              className="w-full min-h-[42px] px-4 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {reviewSubmitting ? 'Publishing...' : 'Publish Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-6 rounded-2xl bg-white border border-[#E2DFD7] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-[#171715]">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <span className="text-xs text-[#5D5B55]">
                  {rev.isSample ? 'Sample Community Preview' : 'Community Review'}
                </span>
              </div>

              <h3 className="text-base font-semibold text-[#171715]">{rev.title}</h3>
              <p className="text-sm text-[#5D5B55] leading-relaxed">{rev.comment}</p>
              <p className="text-xs text-[#5D5B55] pt-2 border-t border-[#E2DFD7]">
                <strong className="text-[#171715] font-medium">{rev.authorName}</strong> ·{' '}
                {rev.authorContext}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-[#E2DFD7] pb-4">
            <h2 className="font-display text-2xl font-bold text-[#171715]">Related Silhouettes</h2>
            <button
              type="button"
              onClick={() => navigate(`/shop?category=${encodeURIComponent(product.category)}`)}
              className="text-sm font-medium text-[#1E40AF] hover:underline cursor-pointer"
            >
              More in {product.category}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-6">
          <div className="border-b border-[#E2DFD7] pb-4">
            <h2 className="font-display text-2xl font-bold text-[#171715]">Recently Viewed</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentlyViewed.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="size-guide-title"
          onClick={() => setSizeGuideOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-[#E2DFD7] rounded-2xl shadow-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E2DFD7] flex items-center justify-between">
              <h2 id="size-guide-title" className="font-display text-lg font-semibold text-[#171715]">
                ShoeVault Size Conversion Guide
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5D5B55] hover:bg-[#ECEAE3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-[#5D5B55]">
                Measure heel-to-toe length standing on paper. If you are between sizes, size up 0.5
                for running shoes and down 0.5 for Chelsea boots.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-[#E2DFD7] text-[#5D5B55]">
                      <th className="py-2 font-semibold">US</th>
                      <th className="py-2 font-semibold">EU</th>
                      <th className="py-2 font-semibold">UK</th>
                      <th className="py-2 font-semibold">Foot Length</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SIZE_GUIDE_ROWS.map((row) => (
                      <tr key={row.us} className="border-b border-[#E2DFD7]/60 text-[#171715]">
                        <td className="py-2 font-medium">{row.us}</td>
                        <td className="py-2">{row.eu}</td>
                        <td className="py-2">{row.uk}</td>
                        <td className="py-2">{row.cm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
