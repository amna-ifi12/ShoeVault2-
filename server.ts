import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import Stripe from 'stripe';
import { z } from 'zod';
import {
  attachStripeSessionToOrder,
  createProductReview,
  createValidatedOrder,
  FLAT_SHIPPING_CENTS,
  FREE_SHIPPING_THRESHOLD_CENTS,
  getOrCreateUser,
  getOrdersForUser,
  getProductBySlug,
  getWishlistProductIds,
  listProducts,
  markOrderPaidByStripeSession,
  mergeWishlistProducts,
  subscribeNewsletter,
  toggleWishlistProduct,
} from './src/db/queries.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env['PORT'] ?? 3000);
const isProduction = process.env['NODE_ENV'] === 'production';

const stripeSecretKey = process.env['STRIPE_SECRET_KEY']?.trim() || '';
const stripeClient = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Catalog Routes
app.get('/api/products', async (req, res) => {
  try {
    const q = req.query;
    const minPrice = q['minPrice'] ? Number(q['minPrice']) : undefined;
    const maxPrice = q['maxPrice'] ? Number(q['maxPrice']) : undefined;

    const products = await listProducts({
      search: typeof q['search'] === 'string' ? q['search'] : undefined,
      category: typeof q['category'] === 'string' ? q['category'] : undefined,
      gender: typeof q['gender'] === 'string' ? q['gender'] : undefined,
      includeUnisex: q['includeUnisex'] === 'true',
      size: typeof q['size'] === 'string' ? q['size'] : undefined,
      color: typeof q['color'] === 'string' ? q['color'] : undefined,
      minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      sort: typeof q['sort'] === 'string' ? q['sort'] : undefined,
      featured: q['featured'] === 'true',
      bestSeller: q['bestSeller'] === 'true',
      newArrival: q['newArrival'] === 'true',
    });

    res.json({ products });
  } catch (error) {
    console.error('GET /api/products error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load catalog.' });
  }
});

app.get('/api/products/:slug', async (req, res) => {
  try {
    const result = await getProductBySlug(req.params.slug);
    if (!result) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(result);
  } catch (error) {
    console.error('GET /api/products/:slug error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load product.' });
  }
});

const reviewSchema = z.object({
  authorName: z.string().trim().min(2).max(60),
  authorContext: z.string().trim().min(2).max(80).default('Verified Fit Note'),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3).max(100),
  comment: z.string().trim().min(10).max(800),
});

app.post('/api/products/:slug/reviews', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = reviewSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all review fields accurately.' });
      return;
    }

    let userId: number | null = null;
    if (req.user) {
      const dbUser = await getOrCreateUser(
        req.user.uid,
        req.user.email ?? '',
        req.user.name,
      );
      userId = dbUser?.id ?? null;
    }

    const result = await createProductReview({
      slug: req.params.slug,
      userId,
      authorName: parsed.data.authorName,
      authorContext: parsed.data.authorContext,
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
    });

    if (!result) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    res.status(201).json(result);
  } catch (error) {
    console.error('POST /api/products/:slug/reviews error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to submit review.' });
  }
});

// Newsletter
const newsletterSchema = z.object({
  email: z.string().trim().email(),
});

app.post('/api/newsletter', async (req, res) => {
  try {
    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    await subscribeNewsletter(parsed.data.email);
    res.json({ subscribed: true, message: 'You are on the ShoeVault release list.' });
  } catch (error) {
    console.error('POST /api/newsletter error:', error);
    res.status(500).json({ error: 'Unable to subscribe right now.' });
  }
});

// Payment configuration status (never returns secret keys)
app.get('/api/payments/config', (_req, res) => {
  res.json({
    stripeConfigured: Boolean(stripeClient),
    mode: stripeClient ? 'stripe' : 'sandbox',
    freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
    flatShippingCents: FLAT_SHIPPING_CENTS,
    supportedMethods: ['cod', 'card_gateway', 'online_gateway'],
  });
});

// Checkout & Order creation
const orderSchema = z.object({
  customerName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().min(6, 'Phone number is required').max(30),
  address: z.string().trim().min(5, 'Street address is required').max(200),
  city: z.string().trim().min(2, 'City is required').max(80),
  postalCode: z.string().trim().min(3, 'Postal code is required').max(24),
  paymentMethod: z.enum(['cod', 'card_gateway', 'online_gateway']),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        selectedSize: z.string().trim().min(1),
        selectedColor: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1, 'Cart cannot be empty'),
});

app.post('/api/orders', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid checkout form data.';
      res.status(400).json({ error: firstIssue });
      return;
    }

    let userId: number | null = null;
    if (req.user) {
      const dbUser = await getOrCreateUser(
        req.user.uid,
        req.user.email ?? '',
        req.user.name,
      );
      userId = dbUser?.id ?? null;
    }

    const { paymentMethod } = parsed.data;
    const isGateway = paymentMethod === 'card_gateway' || paymentMethod === 'online_gateway';

    const paymentProvider =
      paymentMethod === 'cod'
        ? 'cash_on_delivery'
        : stripeClient
          ? 'stripe_checkout'
          : 'sandbox_gateway';

    const paymentStatus =
      paymentMethod === 'cod'
        ? 'pending_cod'
        : stripeClient
          ? 'stripe_pending'
          : 'sandbox_authorized';

    const orderStatus =
      paymentMethod === 'cod'
        ? 'confirmed'
        : stripeClient
          ? 'awaiting_payment'
          : 'confirmed_sandbox';

    const created = await createValidatedOrder({
      userId,
      customerName: parsed.data.customerName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      address: parsed.data.address,
      city: parsed.data.city,
      postalCode: parsed.data.postalCode,
      paymentMethod,
      paymentProvider,
      paymentStatus,
      orderStatus,
      items: parsed.data.items,
    });

    if (isGateway && stripeClient) {
      const appUrl =
        process.env['APP_URL'] ||
        `${req.protocol}://${req.get('host')}`;

      const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = created.items.map(
        (item) => ({
          price_data: {
            currency: 'usd',
            product_data: {
              name: item.productName,
              description: `Size ${item.selectedSize} · ${item.selectedColor}`,
            },
            unit_amount: item.unitPriceCents,
          },
          quantity: item.quantity,
        }),
      );

      if (created.order.shippingCents > 0) {
        lineItems.push({
          price_data: {
            currency: 'usd',
            product_data: { name: 'Standard Shipping' },
            unit_amount: created.order.shippingCents,
          },
          quantity: 1,
        });
      }

      const session = await stripeClient.checkout.sessions.create({
        mode: 'payment',
        customer_email: parsed.data.email,
        line_items: lineItems,
        metadata: {
          orderNumber: created.order.orderNumber,
        },
        success_url: `${appUrl}/checkout?checkout=success&order=${encodeURIComponent(created.order.orderNumber)}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/checkout?checkout=cancelled&order=${encodeURIComponent(created.order.orderNumber)}`,
      });

      await attachStripeSessionToOrder(created.order.id, session.id);

      res.status(201).json({
        order: created.order,
        items: created.items,
        redirectUrl: session.url,
        sandboxMode: false,
      });
      return;
    }

    res.status(201).json({
      order: created.order,
      items: created.items,
      sandboxMode: isGateway && !stripeClient,
    });
  } catch (error) {
    console.error('POST /api/orders error:', error);
    const msg = error instanceof Error ? error.message : 'Unable to place order.';
    const status = msg.includes('stock') || msg.includes('invalid') || msg.includes('available') ? 400 : 500;
    res.status(status).json({ error: msg });
  }
});

app.get('/api/orders/verify-stripe', async (req, res) => {
  try {
    const sessionId = typeof req.query['session_id'] === 'string' ? req.query['session_id'] : '';
    const orderNumber = typeof req.query['order'] === 'string' ? req.query['order'] : '';
    if (!sessionId || !orderNumber || !stripeClient) {
      res.status(400).json({ error: 'Unable to verify Stripe payment session.' });
      return;
    }
    const session = await stripeClient.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === 'paid') {
      const updated = await markOrderPaidByStripeSession(orderNumber, sessionId);
      res.json({ verified: true, order: updated });
      return;
    }
    res.json({ verified: false });
  } catch (error) {
    console.error('GET /api/orders/verify-stripe error:', error);
    res.status(500).json({ error: 'Failed to verify Stripe payment.' });
  }
});

// Authenticated User Account Routes
app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    res.json({ user: dbUser });
  } catch (error) {
    console.error('POST /api/auth/sync error:', error);
    res.status(500).json({ error: 'Failed to sync account.' });
  }
});

app.get('/api/wishlist', requireAuth, async (req: AuthRequest, res) => {
  try {
    await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const productIds = await getWishlistProductIds(req.user!.uid);
    res.json({ productIds });
  } catch (error) {
    console.error('GET /api/wishlist error:', error);
    res.status(500).json({ error: 'Failed to load saved wishlist.' });
  }
});

app.post('/api/wishlist/toggle', requireAuth, async (req: AuthRequest, res) => {
  try {
    const productId = Number(req.body?.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({ error: 'Valid productId is required.' });
      return;
    }
    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const result = await toggleWishlistProduct(dbUser.id, productId);
    res.json(result);
  } catch (error) {
    console.error('POST /api/wishlist/toggle error:', error);
    res.status(500).json({ error: 'Failed to update wishlist.' });
  }
});

app.post('/api/wishlist/merge', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rawIds = Array.isArray(req.body?.productIds) ? req.body.productIds : [];
    const productIds = rawIds
      .map((v: unknown) => Number(v))
      .filter((v: number) => Number.isInteger(v) && v > 0);
    const dbUser = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const merged = await mergeWishlistProducts(dbUser.id, productIds);
    res.json({ productIds: merged });
  } catch (error) {
    console.error('POST /api/wishlist/merge error:', error);
    res.status(500).json({ error: 'Failed to sync wishlist.' });
  }
});

app.get('/api/orders/mine', requireAuth, async (req: AuthRequest, res) => {
  try {
    await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const userOrders = await getOrdersForUser(req.user!.uid);
    res.json({ orders: userOrders });
  } catch (error) {
    console.error('GET /api/orders/mine error:', error);
    res.status(500).json({ error: 'Failed to load your orders.' });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShoeVault server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ShoeVault server:', err);
  process.exit(1);
});
