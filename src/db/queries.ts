import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  newsletterSubscribers,
  orderItems,
  orders,
  products,
  reviews,
  users,
  wishlists,
} from './schema.ts';
import { ensureCatalogSeeded } from './seed.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email, displayName: displayName ?? null })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName: displayName ?? null },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Unable to sync user profile.', { cause: error });
  }
}

export interface ProductFilterParams {
  search?: string;
  category?: string;
  gender?: string;
  includeUnisex?: boolean;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
}

export async function listProducts(filters: ProductFilterParams = {}) {
  try {
    await ensureCatalogSeeded();
    const rows = await db.select().from(products);

    let filtered = rows.filter((p) => {
      if (filters.featured && !p.isFeatured) return false;
      if (filters.bestSeller && !p.isBestSeller) return false;
      if (filters.newArrival && !p.isNewArrival) return false;

      if (filters.category && filters.category !== 'All') {
        if (p.category.toLowerCase() !== filters.category.toLowerCase()) return false;
      }

      if (filters.gender && filters.gender !== 'All') {
        const g = p.gender.toLowerCase();
        const target = filters.gender.toLowerCase();
        if (filters.includeUnisex) {
          if (g !== target && g !== 'unisex') return false;
        } else {
          if (g !== target) return false;
        }
      }

      if (filters.size && filters.size !== 'All') {
        if (!p.sizesJson.includes(filters.size)) return false;
      }

      if (filters.color && filters.color !== 'All') {
        const target = filters.color.toLowerCase();
        const hasColor = p.colorsJson.some((c) => c.name.toLowerCase().includes(target));
        if (!hasColor) return false;
      }

      if (typeof filters.minPrice === 'number' && p.priceCents < filters.minPrice * 100) {
        return false;
      }

      if (typeof filters.maxPrice === 'number' && p.priceCents > filters.maxPrice * 100) {
        return false;
      }

      if (filters.search && filters.search.trim().length > 0) {
        const q = filters.search.trim().toLowerCase();
        const hay = `${p.name} ${p.subtitle} ${p.category} ${p.gender} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    switch (filters.sort) {
      case 'price_asc':
        filtered = filtered.sort((a, b) => a.priceCents - b.priceCents);
        break;
      case 'price_desc':
        filtered = filtered.sort((a, b) => b.priceCents - a.priceCents);
        break;
      case 'popular':
        filtered = filtered.sort(
          (a, b) =>
            Number(b.isBestSeller) - Number(a.isBestSeller) ||
            Number(b.ratingAvg) - Number(a.ratingAvg),
        );
        break;
      case 'newest':
        filtered = filtered.sort(
          (a, b) => Number(b.isNewArrival) - Number(a.isNewArrival) || b.id - a.id,
        );
        break;
      default:
        filtered = filtered.sort(
          (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.id - b.id,
        );
    }

    return filtered;
  } catch (error) {
    console.error('Database listProducts failed:', error);
    throw new Error('Unable to load footwear catalog.', { cause: error });
  }
}

export async function getProductBySlug(slug: string) {
  try {
    await ensureCatalogSeeded();
    const [product] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    if (!product) return null;

    const productReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.productId, product.id))
      .orderBy(desc(reviews.createdAt));

    const allProducts = await db.select().from(products);
    const related = allProducts
      .filter((p) => p.id !== product.id)
      .sort((a, b) => {
        const aSameCat = a.category === product.category ? 1 : 0;
        const bSameCat = b.category === product.category ? 1 : 0;
        return bSameCat - aSameCat || Number(b.ratingAvg) - Number(a.ratingAvg);
      })
      .slice(0, 4);

    return { product, reviews: productReviews, related };
  } catch (error) {
    console.error('Database getProductBySlug failed:', error);
    throw new Error('Unable to load product details.', { cause: error });
  }
}

export async function createProductReview(input: {
  slug: string;
  userId?: number | null;
  authorName: string;
  authorContext: string;
  rating: number;
  title: string;
  comment: string;
}) {
  try {
    await ensureCatalogSeeded();
    const [product] = await db.select().from(products).where(eq(products.slug, input.slug)).limit(1);
    if (!product) return null;

    const [created] = await db
      .insert(reviews)
      .values({
        productId: product.id,
        userId: input.userId ?? null,
        authorName: input.authorName,
        authorContext: input.authorContext,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        isSample: false,
      })
      .returning();

    const stats = await db
      .select({
        count: sql<number>`cast(count(*) as integer)`,
        avg: sql<string>`to_char(avg(${reviews.rating}), 'FM999990.00')`,
      })
      .from(reviews)
      .where(eq(reviews.productId, product.id));

    const reviewCount = stats[0]?.count ?? product.reviewCount + 1;
    const ratingAvg = stats[0]?.avg ?? product.ratingAvg;

    await db
      .update(products)
      .set({ reviewCount, ratingAvg })
      .where(eq(products.id, product.id));

    return { review: created, reviewCount, ratingAvg };
  } catch (error) {
    console.error('Database createProductReview failed:', error);
    throw new Error('Unable to save review.', { cause: error });
  }
}

export async function subscribeNewsletter(email: string) {
  try {
    await db
      .insert(newsletterSubscribers)
      .values({ email: email.toLowerCase().trim() })
      .onConflictDoNothing({ target: newsletterSubscribers.email });
    return { subscribed: true };
  } catch (error) {
    console.error('Database subscribeNewsletter failed:', error);
    throw new Error('Unable to complete newsletter signup.', { cause: error });
  }
}

export async function getWishlistProductIds(uid: string): Promise<number[]> {
  try {
    const rows = await db
      .select({ productId: wishlists.productId })
      .from(wishlists)
      .innerJoin(users, eq(wishlists.userId, users.id))
      .where(eq(users.uid, uid));
    return rows.map((r) => r.productId);
  } catch (error) {
    console.error('Database getWishlistProductIds failed:', error);
    throw new Error('Unable to load wishlist.', { cause: error });
  }
}

export async function toggleWishlistProduct(userId: number, productId: number) {
  try {
    const existing = await db
      .select()
      .from(wishlists)
      .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(wishlists).where(eq(wishlists.id, existing[0].id));
      return { saved: false };
    } else {
      await db.insert(wishlists).values({ userId, productId }).onConflictDoNothing();
      return { saved: true };
    }
  } catch (error) {
    console.error('Database toggleWishlistProduct failed:', error);
    throw new Error('Unable to update wishlist.', { cause: error });
  }
}

export async function mergeWishlistProducts(userId: number, productIds: number[]) {
  try {
    if (productIds.length > 0) {
      const validProducts = await db
        .select({ id: products.id })
        .from(products)
        .where(inArray(products.id, productIds));

      for (const p of validProducts) {
        await db.insert(wishlists).values({ userId, productId: p.id }).onConflictDoNothing();
      }
    }
    const updated = await db
      .select({ productId: wishlists.productId })
      .from(wishlists)
      .where(eq(wishlists.userId, userId));
    return updated.map((r) => r.productId);
  } catch (error) {
    console.error('Database mergeWishlistProducts failed:', error);
    throw new Error('Unable to sync wishlist.', { cause: error });
  }
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 15000;
export const FLAT_SHIPPING_CENTS = 1200;

export interface CreateOrderItemInput {
  productId: number;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

export async function createValidatedOrder(input: {
  userId?: number | null;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: 'cod' | 'card_gateway' | 'online_gateway';
  paymentProvider: string;
  paymentStatus: string;
  orderStatus: string;
  items: CreateOrderItemInput[];
}) {
  try {
    await ensureCatalogSeeded();
    return await db.transaction(async (tx) => {
      const productIds = [...new Set(input.items.map((i) => i.productId))];
      const dbProducts = await tx
        .select()
        .from(products)
        .where(inArray(products.id, productIds));

      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      let subtotalCents = 0;

      const resolvedItems: Array<{
        productId: number;
        productName: string;
        productSlug: string;
        productImage: string;
        selectedSize: string;
        selectedColor: string;
        unitPriceCents: number;
        quantity: number;
      }> = [];

      for (const item of input.items) {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new Error(`Product #${item.productId} is no longer available.`);
        }
        if (!product.sizesJson.includes(item.selectedSize)) {
          throw new Error(`Size ${item.selectedSize} is invalid for ${product.name}.`);
        }
        const colorExists = product.colorsJson.some((c) => c.name === item.selectedColor);
        if (!colorExists) {
          throw new Error(`Color ${item.selectedColor} is invalid for ${product.name}.`);
        }
        if (product.stockCount < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Only ${product.stockCount} left.`);
        }

        await tx
          .update(products)
          .set({ stockCount: sql`${products.stockCount} - ${item.quantity}` })
          .where(eq(products.id, product.id));

        subtotalCents += product.priceCents * item.quantity;
        resolvedItems.push({
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          productImage: product.imagesJson[0] ?? '',
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
          unitPriceCents: product.priceCents,
          quantity: item.quantity,
        });
      }

      const shippingCents =
        subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : FLAT_SHIPPING_CENTS;
      const totalCents = subtotalCents + shippingCents;
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `SV-${Date.now().toString().slice(-4)}${randomDigits}`;

      const [createdOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userId: input.userId ?? null,
          customerName: input.customerName,
          email: input.email,
          phone: input.phone,
          address: input.address,
          city: input.city,
          postalCode: input.postalCode,
          paymentMethod: input.paymentMethod,
          paymentProvider: input.paymentProvider,
          paymentStatus: input.paymentStatus,
          subtotalCents,
          shippingCents,
          totalCents,
          status: input.orderStatus,
        })
        .returning();

      const insertedItems = await tx
        .insert(orderItems)
        .values(
          resolvedItems.map((ri) => ({
            orderId: createdOrder.id,
            ...ri,
          })),
        )
        .returning();

      return { order: createdOrder, items: insertedItems };
    });
  } catch (error) {
    console.error('Database createValidatedOrder failed:', error);
    if (error instanceof Error && (error.message.includes('stock') || error.message.includes('invalid') || error.message.includes('available'))) {
      throw error;
    }
    throw new Error('Unable to create order. Please try again.', { cause: error });
  }
}

export async function attachStripeSessionToOrder(orderId: number, stripeSessionId: string) {
  try {
    await db.update(orders).set({ stripeSessionId }).where(eq(orders.id, orderId));
  } catch (error) {
    console.error('Failed to attach Stripe session ID:', error);
  }
}

export async function markOrderPaidByStripeSession(orderNumber: string, stripeSessionId: string) {
  try {
    const [updated] = await db
      .update(orders)
      .set({ paymentStatus: 'paid', status: 'confirmed' })
      .where(and(eq(orders.orderNumber, orderNumber), eq(orders.stripeSessionId, stripeSessionId)))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Failed to mark Stripe order paid:', error);
    throw new Error('Unable to verify order payment.', { cause: error });
  }
}

export async function getOrdersForUser(uid: string) {
  try {
    const userOrders = await db
      .select({ order: orders })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(orders.createdAt));

    if (userOrders.length === 0) return [];

    const orderIds = userOrders.map((r) => r.order.id);
    const allItems = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    return userOrders.map(({ order }) => ({
      ...order,
      items: allItems.filter((item) => item.orderId === order.id),
    }));
  } catch (error) {
    console.error('Database getOrdersForUser failed:', error);
    throw new Error('Unable to fetch order history.', { cause: error });
  }
}
