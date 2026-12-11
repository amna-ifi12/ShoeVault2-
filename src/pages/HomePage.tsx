import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductMedia } from '../components/ProductMedia.tsx';
import { CATEGORIES, type Product } from '../types/shop.ts';

type ShowcaseTab = 'featured' | 'best_sellers' | 'new_arrivals';

const COMMUNITY_SPOTLIGHTS = [
  {
    name: 'Maya Chen',
    context: 'Industrial Design Student · Vault-01 Studio Runner',
    quote:
      'Switched to the Vault-01 for 10-hour studio days on concrete floors. Heel stability held firm without feeling rigid on my commute.',
  },
  {
    name: 'Devon Brooks',
    context: 'Half-Marathon Pacer · Aero-Light 2.0',
    quote:
      'Breathable speed-mesh actually drains heat at tempo pace, and the rocker toe-off transitions smoothly across wet pavement.',
  },
  {
    name: 'Sora Takahashi',
    context: 'Visual Merchandiser · Elara Sage Low',
    quote:
      'The sage suede pairs cleanly with relaxed denim and tailored trousers alike. Zero break-in soreness on my first weekend trip.',
  },
];

export const HomePage: React.FC = () => {
  const { navigate } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('featured');

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch('/api/products')
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to load footwear collection');
        return (await res.json()) as { products: Product[] };
      })
      .then((data) => {
        if (active) setProducts(data.products);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load products');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const showcaseProducts = products
    .filter((p) => {
      if (activeTab === 'featured') return p.isFeatured;
      if (activeTab === 'best_sellers') return p.isBestSeller;
      return p.isNewArrival;
    })
    .slice(0, 6);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus('error');
      setNewsletterMsg('Please enter a valid email address.');
      return;
    }

    setNewsletterStatus('submitting');
    setNewsletterMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to subscribe.');
      }
      setNewsletterStatus('success');
      setNewsletterMsg(data.message || 'You are on the ShoeVault release list.');
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus('error');
      setNewsletterMsg(err instanceof Error ? err.message : 'Subscription failed.');
    }
  };

  return (
    <div className="space-y-20 pb-8">
      {/* Slim Editorial Announcement Strip */}
      <div className="border-b border-[#E2DFD7] bg-[#ECEAE3]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5D5B55]">
          <span>Free express shipping on orders over $150 · Cash on Delivery available</span>
          <button
            type="button"
            onClick={() => navigate('/shop?sort=newest')}
            className="font-medium text-[#171715] hover:text-[#1E40AF] underline underline-offset-4 cursor-pointer"
          >
            Shop Seasonal Drop 04
          </button>
        </div>
      </div>

      {/* Section 1: Storefront Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-10"
          >
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wider uppercase text-[#1E40AF]">
                Drop 04 · Men, Women & Unisex
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#171715] leading-[1.08]"
                style={{ fontSize: 'clamp(2.2rem, 3.6vw, 3.35rem)', textWrap: 'balance' }}
              >
                Sculpted footwear for everyday movement.
              </h1>
              <p className="text-base text-[#5D5B55] leading-relaxed max-w-md">
                Engineered silhouettes crafted in small batches—pairing tactile suedes, recycled
                performance knits, and bio-EVA cushioning without loud branding.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] focus-visible:ring-offset-2 cursor-pointer"
                >
                  Shop Now
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/shop?sort=newest')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-[#171715] text-sm font-medium hover:bg-[#ECEAE3] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] cursor-pointer"
                >
                  Explore Collection
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E2DFD7] grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="font-semibold text-[#171715]">7 Silhouettes</p>
                <p className="text-[#5D5B55] mt-0.5">Sneakers to Boots</p>
              </div>
              <div>
                <p className="font-semibold text-[#171715]">US 5 – US 13</p>
                <p className="text-[#5D5B55] mt-0.5">Inclusive Sizing</p>
              </div>
              <div>
                <p className="font-semibold text-[#171715]">30-Day Trial</p>
                <p className="text-[#5D5B55] mt-0.5">Easy Exchanges</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => navigate('/product/vault-01-studio-runner')}
            className="lg:col-span-7 group cursor-pointer relative rounded-2xl overflow-hidden border border-[#E2DFD7] bg-[#ECEAE3] min-h-[320px] lg:min-h-[480px]"
          >
            <ProductMedia
              src="/src/assets/images/shoevault_hero_sneaker_1797017857776.jpg"
              alt="Vault-01 Studio Runner in Chalk suede and Cobalt heel accent on travertine plinth"
              className="w-full h-full lg:h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white flex items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-white/80">Featured Silhouette</p>
                <p className="font-display text-xl sm:text-2xl font-semibold mt-0.5">
                  Vault-01 Studio Runner — $168.00
                </p>
              </div>
              <span className="text-xs font-medium underline underline-offset-4 whitespace-nowrap shrink-0">
                View Pair
              </span>
            </div>
          </motion.div>
        </div>

        {/* Category Strip */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {CATEGORIES.filter((c) => c !== 'All').map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => navigate(`/shop?category=${encodeURIComponent(category)}`)}
              className="text-left px-4 py-3.5 rounded-xl bg-white border border-[#E2DFD7] hover:border-[#1E40AF] hover:bg-[#ECEAE3]/50 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] cursor-pointer"
            >
              <p className="text-sm font-medium text-[#171715] truncate">{category}</p>
              <p className="text-xs text-[#5D5B55] mt-0.5">Shop category</p>
            </button>
          ))}
        </div>
      </section>

      {/* Section 2: Curated Collection Grid (Featured / Best Sellers / New Arrivals) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DFD7] pb-5">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-[#5D5B55]">Curated Rotation</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171715]">
              Featured Footwear
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center p-1 rounded-lg bg-[#ECEAE3] border border-[#E2DFD7]">
              {(
                [
                  { id: 'featured', label: 'Featured' },
                  { id: 'best_sellers', label: 'Best Sellers' },
                  { id: 'new_arrivals', label: 'New Arrivals' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white text-[#171715] shadow-xs'
                      : 'text-[#5D5B55] hover:text-[#171715]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="text-sm font-medium text-[#1E40AF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all pairs
            </button>
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[380px] rounded-xl border border-[#E2DFD7] bg-[#ECEAE3]/60 animate-pulse"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="p-6 rounded-xl border border-[#E2DFD7] bg-white text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {showcaseProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Brand Introduction & Editorial Campaign Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#E2DFD7] rounded-2xl overflow-hidden">
          <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-[#ECEAE3]">
            <ProductMedia
              src="/src/assets/images/shoe_casual_minimal_1797017858455.jpg"
              alt="Elara Sage Low suede casual sneaker on travertine stone"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#1E40AF]">
              The ShoeVault Standard
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171715]"
              style={{ textWrap: 'balance' }}
            >
              Material honesty from morning runs to studio nights.
            </h2>
            <p className="text-sm sm:text-base text-[#5D5B55] leading-relaxed">
              Every ShoeVault silhouette begins with anatomical footbeds, LWG-certified leathers, and
              sugarcane bio-EVA compounds. We design gender-inclusive fits for students, creatives,
              and athletes who want one cohesive footwear rotation instead of cluttered trends.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
              <button
                type="button"
                onClick={() => navigate('/women')}
                className="text-left p-4 rounded-xl bg-[#F6F5F1] border border-[#E2DFD7] hover:border-[#1E40AF] transition-colors cursor-pointer"
              >
                <p className="font-semibold text-[#171715]">Shop Women&apos;s →</p>
                <p className="text-xs text-[#5D5B55] mt-1">
                  Tailored suede lows, tempo runners, sandals & loafers.
                </p>
              </button>
              <button
                type="button"
                onClick={() => navigate('/men')}
                className="text-left p-4 rounded-xl bg-[#F6F5F1] border border-[#E2DFD7] hover:border-[#1E40AF] transition-colors cursor-pointer"
              >
                <p className="font-semibold text-[#171715]">Shop Men&apos;s →</p>
                <p className="text-xs text-[#5D5B55] mt-1">
                  Court sports mids, formal derbies, Chelsea boots & runners.
                </p>
              </button>
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/women')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                Explore Women&apos;s
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/men')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-[#171715] text-sm font-medium hover:bg-[#ECEAE3] transition-colors cursor-pointer"
              >
                Explore Men&apos;s
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Community Reviews & Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#5D5B55]">
                Sample Community Previews
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171715]">
                Fit & Comfort Notes
              </h2>
            </div>
            <p className="text-xs text-[#5D5B55]">
              Submit your own verified review on any product page
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COMMUNITY_SPOTLIGHTS.map((item) => (
              <div
                key={item.name}
                className="p-6 rounded-xl bg-white border border-[#E2DFD7] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#171715]" aria-label="5 out of 5 stars">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm text-[#171715] leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
                </div>
                <div className="pt-3 border-t border-[#E2DFD7] text-xs">
                  <p className="font-semibold text-[#171715]">{item.name}</p>
                  <p className="text-[#5D5B55] mt-0.5">{item.context}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter Subscription */}
        <div className="p-7 sm:p-10 rounded-2xl bg-[#ECEAE3] border border-[#E2DFD7] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#171715]">
              Early access to small-batch drops.
            </h2>
            <p className="text-sm text-[#5D5B55]">
              Join the ShoeVault dispatch for restock alerts, colorway previews, and seasonal studio
              releases. No spam.
            </p>
          </div>

          <form
            onSubmit={handleNewsletter}
            noValidate
            className="lg:col-span-6 flex flex-col sm:flex-row gap-3"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 min-h-[44px] px-4 rounded-lg bg-white border border-[#E2DFD7] text-sm text-[#171715] placeholder:text-[#5D5B55]/70 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
            />
            <button
              type="submit"
              disabled={newsletterStatus === 'submitting'}
              className="min-h-[44px] px-6 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {newsletterStatus === 'submitting' ? 'Joining...' : 'Join Dispatch'}
            </button>
          </form>

          {newsletterMsg && (
            <div className="lg:col-span-12 flex items-center gap-2 text-xs">
              {newsletterStatus === 'success' ? (
                <span className="inline-flex items-center gap-1.5 text-[#3F624D] font-medium">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {newsletterMsg}
                </span>
              ) : (
                <span className="text-red-700 font-medium">{newsletterMsg}</span>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
