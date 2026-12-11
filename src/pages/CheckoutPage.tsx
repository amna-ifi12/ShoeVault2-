import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Globe,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductMedia } from '../components/ProductMedia.tsx';
import { authFetch } from '../lib/firebase.ts';
import {
  formatPrice,
  type OrderItemRecord,
  type OrderRecord,
  type PaymentConfig,
} from '../types/shop.ts';

type PaymentMethod = 'cod' | 'card_gateway' | 'online_gateway';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotalCents,
    clearCart,
    navigate,
    searchParams,
    user,
    setAccountOpen,
  } = useStore();

  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
    stripeConfigured: false,
    mode: 'sandbox',
    freeShippingThresholdCents: 15000,
    flatShippingCents: 1200,
    supportedMethods: ['cod', 'card_gateway', 'online_gateway'],
  });

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');

  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order: OrderRecord;
    items: OrderItemRecord[];
    sandboxMode?: boolean;
  } | null>(null);

  useEffect(() => {
    if (user) {
      if (user.displayName && !customerName) setCustomerName(user.displayName);
      if (user.email && !email) setEmail(user.email);
    }
  }, [user, customerName, email]);

  useEffect(() => {
    fetch('/api/payments/config')
      .then(async (res) => (res.ok ? ((await res.json()) as PaymentConfig) : null))
      .then((cfg) => {
        if (cfg) setPaymentConfig(cfg);
      })
      .catch(() => {
        // default config remains safe
      });
  }, []);

  useEffect(() => {
    const checkoutState = searchParams.get('checkout');
    const orderNumber = searchParams.get('order');
    const sessionId = searchParams.get('session_id');

    if (checkoutState === 'success' && orderNumber && sessionId) {
      fetch(
        `/api/orders/verify-stripe?order=${encodeURIComponent(orderNumber)}&session_id=${encodeURIComponent(sessionId)}`,
      )
        .then(async (res) =>
          res.ok ? ((await res.json()) as { verified: boolean; order?: OrderRecord }) : null,
        )
        .then((data) => {
          if (data?.verified && data.order) {
            clearCart();
            setConfirmedOrder({
              order: data.order,
              items: data.order.items ?? [],
              sandboxMode: false,
            });
          }
        })
        .catch(() => {
          // ignore
        });
    } else if (checkoutState === 'cancelled') {
      setCheckoutError('Card checkout was cancelled. Your bag items are still saved.');
    }
  }, [searchParams, clearCart]);

  const shippingCents =
    cart.length === 0
      ? 0
      : cartSubtotalCents >= paymentConfig.freeShippingThresholdCents
        ? 0
        : paymentConfig.flatShippingCents;
  const totalCents = cartSubtotalCents + shippingCents;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (cart.length === 0) {
      setCheckoutError('Your cart is empty.');
      return;
    }

    if (
      customerName.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      phone.trim().length < 6 ||
      address.trim().length < 5 ||
      city.trim().length < 2 ||
      postalCode.trim().length < 3
    ) {
      setCheckoutError('Please complete all required customer and shipping fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = JSON.stringify({
        customerName: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        paymentMethod,
        items: cart.map((item) => ({
          productId: item.productId,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
          quantity: item.quantity,
        })),
      });

      const res = user
        ? await authFetch('/api/orders', { method: 'POST', body: payload })
        : await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
          });

      const data = (await res.json()) as {
        order?: OrderRecord;
        items?: OrderItemRecord[];
        redirectUrl?: string;
        sandboxMode?: boolean;
        error?: string;
      };

      if (!res.ok || !data.order) {
        throw new Error(data.error || 'Unable to process checkout.');
      }

      if (data.redirectUrl) {
        window.location.assign(data.redirectUrl);
        return;
      }

      clearCart();
      setConfirmedOrder({
        order: data.order,
        items: data.items ?? [],
        sandboxMode: data.sandboxMode,
      });
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const { order, items, sandboxMode } = confirmedOrder;
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#3F624D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-mono text-xs font-medium text-[#1E40AF]">
                {order.orderNumber}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171715] mt-1">
                Order Confirmed — Preparing Shipment
              </h1>
              <p className="text-sm text-[#5D5B55] mt-1">
                {order.paymentMethod === 'cod'
                  ? 'Payment Method: Cash on Delivery. Have exact total ready upon courier arrival.'
                  : sandboxMode
                    ? 'Payment Mode: Sandbox Test Gateway Authorization (No real card was charged; configure STRIPE_SECRET_KEY in environment secrets for live processing).'
                    : 'Payment confirmed via Stripe Checkout.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F6F5F1] border border-[#E2DFD7] text-xs">
            <div className="space-y-1">
              <p className="font-semibold uppercase tracking-wider text-[#5D5B55]">Shipping To</p>
              <p className="font-medium text-[#171715]">{order.customerName}</p>
              <p className="text-[#5D5B55]">{order.address}</p>
              <p className="text-[#5D5B55]">
                {order.city}, {order.postalCode}
              </p>
              <p className="text-[#5D5B55]">{order.phone}</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold uppercase tracking-wider text-[#5D5B55]">Payment Summary</p>
              <p className="text-[#171715]">
                Provider:{' '}
                <span className="font-medium capitalize">
                  {order.paymentProvider.replace(/_/g, ' ')}
                </span>
              </p>
              <p className="text-[#171715]">
                Status:{' '}
                <span className="font-medium text-[#3F624D] capitalize">
                  {order.paymentStatus.replace(/_/g, ' ')}
                </span>
              </p>
              <p className="text-[#171715] tabular-nums">
                Total: <strong className="font-semibold">{formatPrice(order.totalCents)}</strong>
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <div className="space-y-3 border-t border-[#E2DFD7] pt-5">
              <h2 className="text-sm font-semibold text-[#171715]">Items in This Order</h2>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 text-sm py-2 border-b border-[#E2DFD7]/60 last:border-none"
                >
                  <div>
                    <p className="font-medium text-[#171715]">
                      {item.productName} × {item.quantity}
                    </p>
                    <p className="text-xs text-[#5D5B55]">
                      {item.selectedSize} · {item.selectedColor}
                    </p>
                  </div>
                  <span className="font-medium text-[#171715] tabular-nums">
                    {formatPrice(item.unitPriceCents * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
            {user && (
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                className="px-5 py-3 rounded-lg border border-[#E2DFD7] text-sm font-medium text-[#171715] hover:bg-[#ECEAE3] cursor-pointer"
              >
                View Order History
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DFD7] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#5D5B55]">
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="hover:text-[#171715] cursor-pointer"
            >
              1. Shopping Cart
            </button>
            <span aria-hidden="true">→</span>
            <span className="font-semibold text-[#1E40AF]">2. Checkout</span>
            <span aria-hidden="true">→</span>
            <span>3. Confirmation</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#171715]">
            Checkout
          </h1>
        </div>

        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5D5B55] hover:text-[#171715] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Cart
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="p-14 rounded-2xl bg-white border border-[#E2DFD7] text-center space-y-4">
          <ShoppingBag className="w-10 h-10 mx-auto text-[#5D5B55]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#171715]">
            Nothing to check out yet
          </h2>
          <p className="text-sm text-[#5D5B55] max-w-md mx-auto">
            Add at least one pair to your cart before completing shipping and payment details.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Explore Collection
            </button>
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="px-5 py-3 rounded-lg border border-[#E2DFD7] text-sm font-medium text-[#171715] hover:bg-[#ECEAE3] cursor-pointer"
            >
              View Cart
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Shipping & Payment Form */}
          <form
            onSubmit={handleCheckoutSubmit}
            noValidate
            className="lg:col-span-7 bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <h2 className="font-display text-xl font-bold text-[#171715]">
              Shipping & Contact Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="co-name" className="block text-xs font-medium text-[#171715] mb-1">
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Jordan Rivera"
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                />
              </div>

              <div>
                <label htmlFor="co-email" className="block text-xs font-medium text-[#171715] mb-1">
                  Email Address
                </label>
                <input
                  id="co-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@example.com"
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                />
              </div>

              <div>
                <label htmlFor="co-phone" className="block text-xs font-medium text-[#171715] mb-1">
                  Phone Number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 234-5678"
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="co-address" className="block text-xs font-medium text-[#171715] mb-1">
                  Shipping Address
                </label>
                <input
                  id="co-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="420 Mercer Street, Apt 4B"
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                />
              </div>

              <div>
                <label htmlFor="co-city" className="block text-xs font-medium text-[#171715] mb-1">
                  City
                </label>
                <input
                  id="co-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="New York"
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                />
              </div>

              <div>
                <label htmlFor="co-postal" className="block text-xs font-medium text-[#171715] mb-1">
                  Postal Code
                </label>
                <input
                  id="co-postal"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="10013"
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-sm text-[#171715] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                />
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="space-y-3 pt-4 border-t border-[#E2DFD7]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#171715]">
                  Payment Method
                </p>
                <span className="text-xs text-[#5D5B55] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#3F624D]" aria-hidden="true" />
                  No raw card data stored
                </span>
              </div>

              <div className="space-y-2.5">
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#171715] bg-[#F6F5F1]'
                      : 'border-[#E2DFD7] bg-white hover:bg-[#F6F5F1]/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 accent-[#1E40AF]"
                  />
                  <div className="flex-1 text-sm">
                    <p className="font-semibold text-[#171715]">Cash on Delivery (COD)</p>
                    <p className="text-xs text-[#5D5B55] mt-0.5">
                      Pay {formatPrice(totalCents)} directly to the courier when your pair arrives.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === 'card_gateway'
                      ? 'border-[#171715] bg-[#F6F5F1]'
                      : 'border-[#E2DFD7] bg-white hover:bg-[#F6F5F1]/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'card_gateway'}
                    onChange={() => setPaymentMethod('card_gateway')}
                    className="mt-1 accent-[#1E40AF]"
                  />
                  <div className="flex-1 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-[#171715] inline-flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4" aria-hidden="true" />
                        Credit / Debit Card
                      </p>
                      <span className="text-xs font-medium text-[#1E40AF]">
                        {paymentConfig.stripeConfigured ? 'Stripe Hosted' : 'Sandbox Mode'}
                      </span>
                    </div>
                    <p className="text-xs text-[#5D5B55] mt-0.5">
                      {paymentConfig.stripeConfigured
                        ? 'Redirects securely to Stripe Hosted Checkout.'
                        : 'Sandbox Test Mode active (STRIPE_SECRET_KEY not set in secrets; simulates hosted authorization without collecting card numbers).'}
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === 'online_gateway'
                      ? 'border-[#171715] bg-[#F6F5F1]'
                      : 'border-[#E2DFD7] bg-white hover:bg-[#F6F5F1]/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'online_gateway'}
                    onChange={() => setPaymentMethod('online_gateway')}
                    className="mt-1 accent-[#1E40AF]"
                  />
                  <div className="flex-1 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-[#171715] inline-flex items-center gap-1.5">
                        <Globe className="w-4 h-4" aria-hidden="true" />
                        Online Payment Gateway
                      </p>
                      <span className="text-xs font-medium text-[#1E40AF]">
                        {paymentConfig.stripeConfigured ? 'Stripe Wallets' : 'Sandbox Mode'}
                      </span>
                    </div>
                    <p className="text-xs text-[#5D5B55] mt-0.5">
                      {paymentConfig.stripeConfigured
                        ? 'Apple Pay, Google Pay, and digital wallet checkout via Stripe.'
                        : 'Configurable digital gateway running in Sandbox Test Mode.'}
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {checkoutError && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {checkoutError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] px-6 rounded-lg bg-[#171715] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting
                ? 'Processing Order...'
                : paymentMethod === 'cod'
                  ? `Place COD Order · ${formatPrice(totalCents)}`
                  : paymentConfig.stripeConfigured
                    ? `Proceed to Stripe Checkout · ${formatPrice(totalCents)}`
                    : `Place Sandbox Test Order · ${formatPrice(totalCents)}`}
            </button>
          </form>

          {/* Right Column: Sticky Order Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E2DFD7] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#171715]">Order Summary</h2>
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer"
              >
                Edit Cart
              </button>
            </div>

            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedSize}-${item.selectedColor}`}
                  className="flex items-center gap-3 pb-3 border-b border-[#E2DFD7]/70 last:border-none"
                >
                  <div className="w-16 h-14 rounded-lg overflow-hidden bg-[#ECEAE3] border border-[#E2DFD7] shrink-0">
                    <ProductMedia
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#171715] truncate">{item.name}</p>
                    <p className="text-xs text-[#5D5B55]">
                      {item.selectedSize} · {item.selectedColor} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#171715] tabular-nums">
                    {formatPrice(item.priceCents * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-sm pt-2 border-t border-[#E2DFD7]">
              <div className="flex justify-between text-[#5D5B55]">
                <span>Subtotal</span>
                <span className="font-medium text-[#171715] tabular-nums">
                  {formatPrice(cartSubtotalCents)}
                </span>
              </div>
              <div className="flex justify-between text-[#5D5B55]">
                <span>Shipping</span>
                <span className="font-medium text-[#171715] tabular-nums">
                  {shippingCents === 0 ? 'Free' : formatPrice(shippingCents)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-[#E2DFD7] flex justify-between text-base font-bold text-[#171715]">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(totalCents)}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
