import { sql } from 'drizzle-orm';
import { db } from './index.ts';
import { products, reviews, type ProductColor, type ProductSpec } from './schema.ts';

interface SeedProduct {
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  gender: string;
  priceCents: number;
  originalPriceCents: number | null;
  description: string;
  badge: string | null;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  ratingAvg: string;
  reviewCount: number;
  stockCount: number;
  sizesJson: string[];
  colorsJson: ProductColor[];
  imagesJson: string[];
  specsJson: ProductSpec[];
  sampleReview: {
    authorName: string;
    authorContext: string;
    rating: number;
    title: string;
    comment: string;
  };
}

const SEED_PRODUCTS: SeedProduct[] = [
  {
    slug: 'vault-01-studio-runner',
    name: 'Vault-01 Studio Runner',
    subtitle: 'Chalk suede & dual-density sole',
    category: 'Sneakers',
    gender: 'Unisex',
    priceCents: 16800,
    originalPriceCents: null,
    description:
      'Built for all-day city miles without sacrificing sculptural minimalism. The Vault-01 pairs Italian-milled chalk suede overlays with breathable organic cotton canvas, a cobalt heel stabilizer, and a responsive dual-density EVA midsole.',
    badge: 'New Arrival',
    isBestSeller: true,
    isNewArrival: true,
    isFeatured: true,
    ratingAvg: '4.90',
    reviewCount: 1,
    stockCount: 28,
    sizesJson: ['US 6', 'US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
    colorsJson: [
      { name: 'Chalk / Cobalt', hex: '#EDEAE2' },
      { name: 'Obsidian Slate', hex: '#232426' },
      { name: 'Warm Sand', hex: '#D4C7B4' },
    ],
    imagesJson: [
      '/src/assets/images/shoevault_hero_sneaker_1797017857776.jpg',
      'svg://blueprint-sneaker',
      'svg://sole-traction',
    ],
    specsJson: [
      { label: 'Upper Material', value: 'LWG Gold-Rated Suede & Full-Grain Calfskin' },
      { label: 'Midsole', value: 'Dual-Density Bio-EVA Cushioning' },
      { label: 'Outsole', value: 'High-Abrasion Natural Gum Compound' },
      { label: 'Weight', value: '318 g (US 9)' },
      { label: 'Drop', value: '8 mm' },
      { label: 'Fit Profile', value: 'True to size · Medium D/B width' },
    ],
    sampleReview: {
      authorName: 'Maya Chen',
      authorContext: 'Sample Community Review · US 8',
      rating: 5,
      title: 'Cleanest everyday silhouette in my rotation',
      comment:
        'Wore the Chalk / Cobalt pair straight out of the box for a 10-hour studio day. The suede resists scuffs nicely and the heel cup locks in without rubbing.',
    },
  },
  {
    slug: 'aero-light-2-marathon',
    name: 'Aero-Light 2.0 Marathon',
    subtitle: 'Engineered speed-mesh & carbon-inspired plate',
    category: 'Running shoes',
    gender: 'Unisex',
    priceCents: 18500,
    originalPriceCents: 21000,
    description:
      'Engineered for tempo mornings and high-cadence road runs. An ultra-ventilated micro-mesh upper sits atop our Kinetic-Lite foam rocker geometry, delivering crisp energy return and featherweight lockdown.',
    badge: 'Best Seller',
    isBestSeller: true,
    isNewArrival: false,
    isFeatured: true,
    ratingAvg: '4.80',
    reviewCount: 1,
    stockCount: 19,
    sizesJson: ['US 6', 'US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
    colorsJson: [
      { name: 'Alabaster / Cobalt', hex: '#F2F3F5' },
      { name: 'Carbon Graphite', hex: '#3A3D42' },
    ],
    imagesJson: [
      '/src/assets/images/shoe_running_aero_1797017857969.jpg',
      'svg://blueprint-runner',
      'svg://sole-traction',
    ],
    specsJson: [
      { label: 'Upper Material', value: '3D Breathable Monofilament SpeedMesh' },
      { label: 'Midsole', value: 'Nitrogen-Infused Kinetic-Lite Foam' },
      { label: 'Outsole', value: 'Zoned Wet-Grip Carbon Rubber' },
      { label: 'Weight', value: '232 g (US 9)' },
      { label: 'Drop', value: '6 mm' },
      { label: 'Fit Profile', value: 'Snug athletic lockdown' },
    ],
    sampleReview: {
      authorName: 'Devon Brooks',
      authorContext: 'Sample Community Review · US 10',
      rating: 5,
      title: 'Breathes effortlessly at 5K pace',
      comment:
        'Noticeably lighter than my usual daily trainers. The forefoot rocker transitions smoothly without feeling unstable on sharp turns.',
    },
  },
  {
    slug: 'apex-k1-court-mid',
    name: 'Apex K1 Court Mid',
    subtitle: 'Tumbled bone leather & graphite nubuck',
    category: 'Sports shoes',
    gender: 'Men',
    priceCents: 19500,
    originalPriceCents: null,
    description:
      'A mid-top court performer reimagined for off-court street styling. Built with supple tumbled leather, reinforced lateral containment outriggers, and a herringbone traction tread that bites hardwood and concrete alike.',
    badge: 'Best Seller',
    isBestSeller: true,
    isNewArrival: false,
    isFeatured: false,
    ratingAvg: '4.90',
    reviewCount: 1,
    stockCount: 15,
    sizesJson: ['US 8', 'US 9', 'US 10', 'US 11', 'US 12', 'US 13'],
    colorsJson: [
      { name: 'Bone / Graphite', hex: '#E4DFD5' },
      { name: 'Triple Chalk', hex: '#F3F1EC' },
    ],
    imagesJson: [
      '/src/assets/images/shoe_sports_court_1797017857147.jpg',
      'svg://blueprint-court',
      'svg://sole-traction',
    ],
    specsJson: [
      { label: 'Upper Material', value: 'Full-Grain Tumbled Leather & Nubuck Collar' },
      { label: 'Midsole', value: 'Articulated Shank + Impact Heel Pod' },
      { label: 'Outsole', value: 'Multi-Directional Herringbone Rubber' },
      { label: 'Weight', value: '390 g (US 10)' },
      { label: 'Collar Height', value: 'Mid-cut padded ankle lock' },
      { label: 'Fit Profile', value: 'True to size' },
    ],
    sampleReview: {
      authorName: 'Jordan Patel',
      authorContext: 'Sample Community Review · US 10.5',
      rating: 5,
      title: 'Real lateral support with clean proportions',
      comment:
        'Most court mids look bulky with relaxed trousers, but the Bone / Graphite paneling wears effortlessly off the court too.',
    },
  },
  {
    slug: 'elara-sage-low',
    name: 'Elara Sage Low',
    subtitle: 'Brushed sage suede & raw gum cupsole',
    category: 'Casual shoes',
    gender: 'Women',
    priceCents: 14200,
    originalPriceCents: null,
    description:
      'Inspired by vintage indoor court trainers and refined for modern capsule wardrobes. Features a whisper-soft brushed sage T-toe cap, cream calfskin quarters, and a stitched raw gum rubber cupsole.',
    badge: 'New Arrival',
    isBestSeller: true,
    isNewArrival: true,
    isFeatured: true,
    ratingAvg: '4.90',
    reviewCount: 1,
    stockCount: 31,
    sizesJson: ['US 5', 'US 6', 'US 7', 'US 8', 'US 9', 'US 10'],
    colorsJson: [
      { name: 'Sage / Cream', hex: '#94A190' },
      { name: 'Warm Chalk', hex: '#ECE8DF' },
      { name: 'Espresso Suede', hex: '#4B3E36' },
    ],
    imagesJson: [
      '/src/assets/images/shoe_casual_minimal_1797017858455.jpg',
      'svg://blueprint-casual',
      'svg://sole-traction',
    ],
    specsJson: [
      { label: 'Upper Material', value: 'Velvet Split Suede & Butter-Soft Leather' },
      { label: 'Lining', value: 'Breathable Micro-Perforated Pigskin' },
      { label: 'Outsole', value: '360° Stitched Natural Gum Cupsole' },
      { label: 'Weight', value: '275 g (US 7)' },
      { label: 'Footbed', value: 'Removable Ortho-Cork Insole' },
      { label: 'Fit Profile', value: 'True to size · Tailored toe box' },
    ],
    sampleReview: {
      authorName: 'Sora Takahashi',
      authorContext: 'Sample Community Review · US 7',
      rating: 5,
      title: 'Matches wide-leg denim and tailored skirts',
      comment:
        'The sage suede tone is subtle in person and the gum sole adds warmth without shouting. Zero break-in time.',
    },
  },
  {
    slug: 'atelier-lug-chelsea',
    name: 'Atelier Lug Chelsea',
    subtitle: 'Weather-sealed espresso calfskin & storm welt',
    category: 'Boots',
    gender: 'Unisex',
    priceCents: 23500,
    originalPriceCents: null,
    description:
      'Architectural weather protection built on a lightweight commando lug platform. Hand-lasted in water-repellent espresso calfskin with high-recovery Italian elastic gussets and cushioned Poron arch support.',
    badge: 'Limited Run',
    isBestSeller: true,
    isNewArrival: false,
    isFeatured: true,
    ratingAvg: '4.85',
    reviewCount: 1,
    stockCount: 12,
    sizesJson: ['US 6', 'US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
    colorsJson: [
      { name: 'Espresso Black', hex: '#282220' },
      { name: 'Saddle Umber', hex: '#5D4032' },
    ],
    imagesJson: [
      '/src/assets/images/shoe_boot_chelsea_1797017858608.jpg',
      'svg://blueprint-boot',
      'svg://sole-traction',
    ],
    specsJson: [
      { label: 'Upper Material', value: 'Hydro-Treated Full-Grain Calfskin' },
      { label: 'Construction', value: '360° Storm-Welt Stitched Sole' },
      { label: 'Outsole', value: 'Featherweight Expanded Rubber Lug' },
      { label: 'Heel Height', value: '38 mm' },
      { label: 'Shaft Height', value: '155 mm' },
      { label: 'Fit Profile', value: 'Size down 0.5 if between sizes' },
    ],
    sampleReview: {
      authorName: 'Liam Vance',
      authorContext: 'Sample Community Review · US 9',
      rating: 5,
      title: 'Surprisingly light for a lug-sole boot',
      comment:
        'Expected a heavy winter boot, got sneaker-level comfort with clean matte leather that shrugs off rain.',
    },
  },
  {
    slug: 'monolith-cognac-derby',
    name: 'Monolith Cognac Derby',
    subtitle: 'Hand-burnished calfskin & stacked leather heel',
    category: 'Formal shoes',
    gender: 'Men',
    priceCents: 24800,
    originalPriceCents: null,
    description:
      'Formalwear stripped of stuffy stiffness. Our Monolith Derby combines a softly rounded contemporary toe last with hand-burnished cognac vegetable-tanned leather and a concealed comfort cork midsole.',
    badge: null,
    isBestSeller: false,
    isNewArrival: false,
    isFeatured: true,
    ratingAvg: '4.80',
    reviewCount: 1,
    stockCount: 14,
    sizesJson: ['US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
    colorsJson: [
      { name: 'Burnished Cognac', hex: '#7A3E1D' },
      { name: 'Matte Onyx', hex: '#1B1B1B' },
    ],
    imagesJson: [
      '/src/assets/images/shoe_formal_derby_1797017858939.jpg',
      'svg://blueprint-derby',
      'svg://sole-traction',
    ],
    specsJson: [
      { label: 'Upper Material', value: 'Hand-Burnished Tuscan Calfskin' },
      { label: 'Construction', value: 'Blake-Stitched Resoleable Welt' },
      { label: 'Outsole', value: 'Leather + Embedded Vibram Forefoot Pad' },
      { label: 'Lining', value: 'Vegetable-Tanned Glove Leather' },
      { label: 'Heel Stack', value: '26 mm Layered Leather' },
      { label: 'Fit Profile', value: 'True to dress shoe sizing' },
    ],
    sampleReview: {
      authorName: 'Noah Sterling',
      authorContext: 'Sample Community Review · US 10',
      rating: 5,
      title: 'Wedding-ready without the blisters',
      comment:
        'The subtle rubber forefoot insert saves you on slick studio floors while keeping a traditional stacked leather profile.',
    },
  },
  {
    slug: 'cloudform-recovery-slide',
    name: 'CloudForm Recovery Slide',
    subtitle: 'One-piece molded sugarcane bio-EVA',
    category: 'Sandals and slides',
    gender: 'Unisex',
    priceCents: 7800,
    originalPriceCents: null,
    description:
      'Sculpted ergonomic recovery footwear cast from a single mold of closed-cell sugarcane EVA. Contoured arch cradle and 42 mm plush heel rebound relieve tired feet after runs or long studio shifts.',
    badge: 'New Arrival',
    isBestSeller: false,
    isNewArrival: true,
    isFeatured: false,
    ratingAvg: '4.75',
    reviewCount: 1,
    stockCount: 44,
    sizesJson: ['US 6', 'US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
    colorsJson: [
      { name: 'Limestone Sand', hex: '#DDD5C7' },
      { name: 'Slate Charcoal', hex: '#34363A' },
      { name: 'Cobalt Chalk', hex: '#3B5998' },
    ],
    imagesJson: ['/assets/aistudio/images__6__c57e283e.jpg', 'svg://sole-traction'],
    specsJson: [
      { label: 'Material', value: 'Closed-Cell Bio-EVA (35% Sugarcane)' },
      { label: 'Stack Height', value: '42 mm Heel / 34 mm Forefoot' },
      { label: 'Care', value: 'Waterproof & Rinseable' },
      { label: 'Weight', value: '165 g (US 9)' },
      { label: 'Fit Profile', value: 'Relaxed slip-on fit' },
    ],
    sampleReview: {
      authorName: 'Kira Alvarez',
      authorContext: 'Sample Community Review · US 8',
      rating: 5,
      title: 'Arch support actually holds up',
      comment:
        'Unlike squishy foam slides that collapse in a month, the CloudForm holds its contoured arch cradle daily.',
    },
  },
  {
    slug: 'strata-buckle-sandal',
    name: 'Strata Double-Strap Sandal',
    subtitle: 'Anatomical cork footbed & suede straps',
    category: 'Sandals and slides',
    gender: 'Women',
    priceCents: 11800,
    originalPriceCents: null,
    description:
      'Warm-weather tailoring with tactile matte hardware. Soft unlined nubuck straps adjust cleanly over an anatomical natural cork-latex footbed lined in moisture-wicking micro-suede.',
    badge: null,
    isBestSeller: false,
    isNewArrival: true,
    isFeatured: false,
    ratingAvg: '4.80',
    reviewCount: 1,
    stockCount: 22,
    sizesJson: ['US 5', 'US 6', 'US 7', 'US 8', 'US 9', 'US 10'],
    colorsJson: [
      { name: 'Oatmeal Suede', hex: '#D8CFC0' },
      { name: 'Moss Olive', hex: '#6F7765' },
    ],
    imagesJson: ['/assets/aistudio/images__7__06252ba4.jpg', 'svg://sole-traction'],
    specsJson: [
      { label: 'Straps', value: 'Unlined Italian Nubuck + Anodized Buckles' },
      { label: 'Footbed', value: 'Anatomical Portuguese Cork & Latex' },
      { label: 'Outsole', value: 'Lightweight Sawtooth EVA' },
      { label: 'Weight', value: '240 g (US 7)' },
      { label: 'Fit Profile', value: 'True to size · Adjustable width' },
    ],
    sampleReview: {
      authorName: 'Elena Rossi',
      authorContext: 'Sample Community Review · US 7',
      rating: 5,
      title: 'Minimal hardware, serious arch contour',
      comment:
        'Molded to my foot within two afternoons and looks polished with linen trousers.',
    },
  },
  {
    slug: 'kinetix-knit-tempo',
    name: 'Kinetix Knit Tempo',
    subtitle: 'Sock-fit recycled yarn & rebound heel',
    category: 'Running shoes',
    gender: 'Women',
    priceCents: 15800,
    originalPriceCents: null,
    description:
      'A seamless circular-knit upper hugs the instep like a second skin, paired with a flared Pebax-blend heel crash pad tuned for smooth daily road mileage and studio conditioning.',
    badge: 'New Arrival',
    isBestSeller: false,
    isNewArrival: true,
    isFeatured: false,
    ratingAvg: '4.85',
    reviewCount: 1,
    stockCount: 26,
    sizesJson: ['US 5', 'US 6', 'US 7', 'US 8', 'US 9', 'US 10'],
    colorsJson: [
      { name: 'Chalk / Mist', hex: '#E8EAE8' },
      { name: 'Cobalt Dusk', hex: '#2D4373' },
    ],
    imagesJson: ['/assets/aistudio/images__9__87a89051.jpg', 'svg://sole-traction'],
    specsJson: [
      { label: 'Upper', value: '78% Recycled PET Seamless Engineered Knit' },
      { label: 'Midsole', value: 'Pebax-Blend Rebound Core' },
      { label: 'Weight', value: '218 g (US 7)' },
      { label: 'Drop', value: '7 mm' },
      { label: 'Fit Profile', value: 'Adaptive sock-fit collar' },
    ],
    sampleReview: {
      authorName: 'Talia Monroe',
      authorContext: 'Sample Community Review · US 7.5',
      rating: 5,
      title: 'Zero tongue slip on intervals',
      comment:
        'The one-piece knit collar feels secure right around the ankle without pinching.',
    },
  },
  {
    slug: 'vance-sculpted-loafer',
    name: 'Vance Sculpted Loafer',
    subtitle: 'Apron-stitched calfskin & crepe-hybrid sole',
    category: 'Formal shoes',
    gender: 'Women',
    priceCents: 21000,
    originalPriceCents: null,
    description:
      'A sleek modern penny loafer bridging tailored office dressing and weekend denim. Crafted from supple box calfskin with hand-sewn apron moc stitching and a shock-absorbing crepe-hybrid sole.',
    badge: null,
    isBestSeller: false,
    isNewArrival: false,
    isFeatured: false,
    ratingAvg: '4.80',
    reviewCount: 1,
    stockCount: 17,
    sizesJson: ['US 5', 'US 6', 'US 7', 'US 8', 'US 9', 'US 10'],
    colorsJson: [
      { name: 'Deep Oxblood', hex: '#4A1F24' },
      { name: 'Jet Calfskin', hex: '#1B1B1D' },
    ],
    imagesJson: ['/assets/aistudio/images__8__c89df26b.jpg', 'svg://sole-traction'],
    specsJson: [
      { label: 'Upper', value: 'Smooth Box Calfskin' },
      { label: 'Insole', value: 'Memory-Foam Cushioned Leather Footbed' },
      { label: 'Outsole', value: 'Flexible Crepe-Textured Rubber' },
      { label: 'Heel Height', value: '24 mm' },
      { label: 'Fit Profile', value: 'True to size' },
    ],
    sampleReview: {
      authorName: 'Camille Laurent',
      authorContext: 'Sample Community Review · US 8',
      rating: 5,
      title: 'Dressed-up look with sneaker bounce',
      comment:
        'Walked 14,000 steps across downtown on day one without needing heel grips.',
    },
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureCatalogSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const [{ count }] = await db
        .select({ count: sql<number>`cast(count(*) as integer)` })
        .from(products);

      if (count > 0) {
        return;
      }

      for (const item of SEED_PRODUCTS) {
        const [inserted] = await db
          .insert(products)
          .values({
            slug: item.slug,
            name: item.name,
            subtitle: item.subtitle,
            category: item.category,
            gender: item.gender,
            priceCents: item.priceCents,
            originalPriceCents: item.originalPriceCents,
            description: item.description,
            badge: item.badge,
            isBestSeller: item.isBestSeller,
            isNewArrival: item.isNewArrival,
            isFeatured: item.isFeatured,
            ratingAvg: item.ratingAvg,
            reviewCount: item.reviewCount,
            stockCount: item.stockCount,
            sizesJson: item.sizesJson,
            colorsJson: item.colorsJson,
            imagesJson: item.imagesJson,
            specsJson: item.specsJson,
          })
          .onConflictDoNothing({ target: products.slug })
          .returning();

        if (inserted) {
          await db.insert(reviews).values({
            productId: inserted.id,
            authorName: item.sampleReview.authorName,
            authorContext: item.sampleReview.authorContext,
            rating: item.sampleReview.rating,
            title: item.sampleReview.title,
            comment: item.sampleReview.comment,
            isSample: true,
          });
        }
      }
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
