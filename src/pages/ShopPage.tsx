import React, { useEffect, useMemo, useState } from 'react';
import { Heart, Search, SlidersHorizontal, User as UserIcon, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductMedia } from '../components/ProductMedia.tsx';
import { CATEGORIES, GENDERS, type Product } from '../types/shop.ts';

interface ShopPageProps {
  presetGender?: 'Women' | 'Men';
}

const SIZES = ['All', 'US 5', 'US 6', 'US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12', 'US 13'];
const COLORS = ['All', 'Chalk', 'Obsidian', 'Cobalt', 'Sage', 'Cognac', 'Espresso', 'Sand', 'Bone', 'Oxblood'];

export const ShopPage: React.FC<ShopPageProps> = ({ presetGender }) => {
  const { searchParams, wishlistIds, user, setAccountOpen } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [category, setCategory] = useState(() => searchParams.get('category') || 'All');
  const [gender, setGender] = useState(() => presetGender || searchParams.get('gender') || 'All');
  const [includeUnisex, setIncludeUnisex] = useState(() => Boolean(presetGender));
  const [size, setSize] = useState(() => searchParams.get('size') || 'All');
  const [color, setColor] = useState(() => searchParams.get('color') || 'All');
  const [maxPrice, setMaxPrice] = useState<number>(() => {
    const p = Number(searchParams.get('maxPrice'));
    return Number.isFinite(p) && p > 0 ? p : 300;
  });
  const [sort, setSort] = useState(() => searchParams.get('sort') || 'featured');
  const [savedOnly, setSavedOnly] = useState(() => searchParams.get('saved') === '1');

  useEffect(() => {
    setGender(presetGender || searchParams.get('gender') || 'All');
    setIncludeUnisex(Boolean(presetGender));
    setCategory(searchParams.get('category') || 'All');
    setSort(searchParams.get('sort') || 'featured');
    setSearch(searchParams.get('search') || '');
    setSavedOnly(searchParams.get('saved') === '1');
  }, [presetGender, searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category !== 'All') params.set('category', category);
    if (gender !== 'All') params.set('gender', gender);
    if (includeUnisex && (gender === 'Women' || gender === 'Men')) {
      params.set('includeUnisex', 'true');
    }
    if (size !== 'All') params.set('size', size);
    if (color !== 'All') params.set('color', color);
    if (maxPrice < 300) params.set('maxPrice', String(maxPrice));
    if (sort) params.set('sort', sort);

    fetch(`/api/products?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to load collection');
        return (await res.json()) as { products: Product[] };
      })
      .then((data) => {
        if (active) setProducts(data.products);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load collection');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, gender, includeUnisex, size, color, maxPrice, sort]);

  const displayedProducts = useMemo(() => {
    if (!savedOnly) return products;
    return products.filter((p) => wishlistIds.includes(p.id));
  }, [products, savedOnly, wishlistIds]);

  const hasActiveFilters =
    search.trim() !== '' ||
    category !== 'All' ||
    (!presetGender && gender !== 'All') ||
    size !== 'All' ||
    color !== 'All' ||
    maxPrice < 300 ||
    savedOnly;

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setGender(presetGender || 'All');
    setIncludeUnisex(Boolean(presetGender));
    setSize('All');
    setColor('All');
    setMaxPrice(300);
    setSort('featured');
    setSavedOnly(false);
  };

  const pageTitle =
    presetGender === 'Women'
      ? "Women's Footwear"
      : presetGender === 'Men'
        ? "Men's Footwear"
        : 'Shop Collection';

  const pageSubtitle =
    presetGender === 'Women'
      ? 'Sculpted low-tops, breathable knit runners, penny loafers, and warm-weather sandals tailored for daily movement.'
      : presetGender === 'Men'
        ? 'Court mid-tops, burnished leather derbies, weather-sealed Chelsea boots, and all-day runners.'
        : 'Explore every ShoeVault silhouette across sneakers, running, court sports, boots, formal leather, and slides.';

  const bannerImg =
    presetGender === 'Women'
      ? '/src/assets/images/shoe_casual_minimal_1797017858455.jpg'
      : presetGender === 'Men'
        ? '/src/assets/images/shoe_sports_court_1797017857147.jpg'
        : null;

  const FilterControls = (
    <div className="space-y-6">
      {/* Gender / Fit Filter */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#171715]">Collection</p>
        {presetGender ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIncludeUnisex(true)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                includeUnisex
                  ? 'bg-[#171715] text-white border-[#171715]'
                  : 'bg-white text-[#171715] border-[#E2DFD7] hover:bg-[#ECEAE3]'
              }`}
            >
              {presetGender} + Unisex
            </button>
            <button
              type="button"
              onClick={() => setIncludeUnisex(false)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                !includeUnisex
                  ? 'bg-[#171715] text-white border-[#171715]'
                  : 'bg-white text-[#171715] border-[#E2DFD7] hover:bg-[#ECEAE3]'
              }`}
            >
              {presetGender} Exclusive
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {GENDERS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGender(g);
                  setIncludeUnisex(false);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  gender === g
                    ? 'bg-[#171715] text-white border-[#171715]'
                    : 'bg-white text-[#171715] border-[#E2DFD7] hover:bg-[#ECEAE3]'
                }`}
              >
                {g === 'All' ? 'All Genders' : g}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Category Filter */}
      <div className="space-y-2.5 pt-4 border-t border-[#E2DFD7]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#171715]">Category</p>
        <div className="space-y-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#1E40AF]/10 text-[#1E40AF] font-semibold'
                  : 'text-[#5D5B55] hover:text-[#171715] hover:bg-[#ECEAE3]/60'
              }`}
            >
              {cat === 'All' ? 'All Shoes' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Size Filter */}
      <div className="space-y-2.5 pt-4 border-t border-[#E2DFD7]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#171715]">Size</p>
        <div className="grid grid-cols-3 gap-1.5">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={`py-1.5 px-2 rounded-md text-xs font-medium border tabular-nums transition-colors cursor-pointer ${
                size === s
                  ? 'bg-[#171715] text-white border-[#171715]'
                  : 'bg-white text-[#171715] border-[#E2DFD7] hover:bg-[#ECEAE3]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Color Filter */}
      <div className="space-y-2.5 pt-4 border-t border-[#E2DFD7]">
        <label htmlFor="filter-color" className="block text-xs font-semibold uppercase tracking-wider text-[#171715]">
          Colorway
        </label>
        <select
          id="filter-color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="w-full min-h-[40px] px-3 rounded-lg bg-white border border-[#E2DFD7] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
        >
          {COLORS.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Colors' : c}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5 pt-4 border-t border-[#E2DFD7]">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="filter-price" className="font-semibold uppercase tracking-wider text-[#171715]">
            Max Price
          </label>
          <span className="font-mono font-medium text-[#171715] tabular-nums">
            {maxPrice >= 300 ? 'Any ($300+)' : `Up to $${maxPrice}`}
          </span>
        </div>
        <input
          id="filter-price"
          type="range"
          min={80}
          max={300}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#1E40AF] cursor-pointer"
        />
      </div>

      {/* Wishlist Toggle */}
      <div className="pt-4 border-t border-[#E2DFD7]">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="text-sm font-medium text-[#171715]">
            Saved Wishlist Only ({wishlistIds.length})
          </span>
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(e) => setSavedOnly(e.target.checked)}
            className="w-4 h-4 accent-[#1E40AF] rounded cursor-pointer"
          />
        </label>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2.5 px-4 rounded-lg border border-[#E2DFD7] text-xs font-medium text-[#171715] hover:bg-[#ECEAE3] transition-colors cursor-pointer"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Dedicated Women / Men Editorial Banner */}
      {presetGender && bannerImg && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch bg-white border border-[#E2DFD7] rounded-2xl overflow-hidden">
          <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#1E40AF]">
              ShoeVault · {presetGender}&apos;s Edit
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#171715]">
              {pageTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#5D5B55] max-w-xl leading-relaxed">
              {pageSubtitle}
            </p>
          </div>
          <div className="md:col-span-5 aspect-[4/3] md:aspect-auto bg-[#ECEAE3]">
            <ProductMedia
              src={bannerImg}
              alt={`${presetGender}'s footwear editorial showcase`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Search & Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DFD7] pb-6">
        {!presetGender ? (
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-[#5D5B55]">
              {gender !== 'All' ? `${gender}'s Footwear` : 'Full Archive'} ·{' '}
              {category === 'All' ? 'All Categories' : category}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#171715]">
              {pageTitle}
            </h1>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                savedOnly
                  ? 'bg-[#171715] text-white border-[#171715]'
                  : 'bg-white text-[#171715] border-[#E2DFD7] hover:bg-[#ECEAE3]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${savedOnly ? 'fill-current' : ''}`} />
              Saved ({wishlistIds.length})
            </button>
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E2DFD7] bg-white text-[#171715] hover:bg-[#ECEAE3] transition-colors cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" />
              {user ? user.displayName?.split(' ')[0] || 'Account' : 'Sign In'}
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-[#5D5B55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="shop-search" className="sr-only">
              Search shoes
            </label>
            <input
              id="shop-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sneakers, boots..."
              className="w-full min-h-[42px] pl-10 pr-8 rounded-lg bg-white border border-[#E2DFD7] text-sm text-[#171715] placeholder:text-[#5D5B55]/70 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5D5B55] hover:text-[#171715]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="shop-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="flex-1 sm:flex-none min-h-[42px] px-3.5 rounded-lg bg-white border border-[#E2DFD7] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest Arrivals</option>
              <option value="popular">Sort: Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-2 min-h-[42px] px-4 rounded-lg bg-white border border-[#E2DFD7] text-sm font-medium text-[#171715] hover:bg-[#ECEAE3]"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              Filters
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Collapsible Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="lg:hidden p-5 rounded-xl bg-white border border-[#E2DFD7]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#171715]">Filter Footwear</h2>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="text-xs font-medium text-[#1E40AF]"
            >
              Done
            </button>
          </div>
          {FilterControls}
        </div>
      )}

      {/* Main Layout: Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 p-5 rounded-xl bg-white border border-[#E2DFD7] sticky top-24">
          {FilterControls}
        </aside>

        <div className="lg:col-span-9 space-y-5">
          <div className="flex items-center justify-between text-xs text-[#5D5B55]">
            <span className="tabular-nums">
              Showing {displayedProducts.length} {displayedProducts.length === 1 ? 'pair' : 'pairs'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-[#1E40AF] hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>

          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-[360px] rounded-xl border border-[#E2DFD7] bg-[#ECEAE3]/60 animate-pulse"
                />
              ))}
            </div>
          )}

          {error && (
            <div className="p-6 rounded-xl bg-white border border-[#E2DFD7] text-sm text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && displayedProducts.length === 0 && (
            <div className="p-12 rounded-2xl bg-white border border-[#E2DFD7] text-center space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#171715]">
                No pairs match these filters
              </h2>
              <p className="text-sm text-[#5D5B55] max-w-md mx-auto">
                Try broadening your size, colorway, or price ceiling to view more ShoeVault silhouettes.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}

          {!loading && !error && displayedProducts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
