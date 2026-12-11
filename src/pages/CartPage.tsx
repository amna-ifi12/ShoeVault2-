import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductMedia } from '../components/ProductMedia.tsx';
import { formatPrice, type PaymentConfig } from '../types/shop.ts';

export const CartPage: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotalCents,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    navigate,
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

  const shippingCents =
    cart.length === 0
      ? 0
      : cartSubtotalCents >= paymentConfig.freeShippingThresholdCents
        ? 0
        : paymentConfig.flatShippingCents;
  const totalCents = cartSubtotalCents + shippingCents;
  const amountToFreeShipping = Math.max(
    0,
    paymentConfig.freeShippingThresholdCents - cartSubtotalCents,
  );
  const progressPct = Math.min(
    100,
    Math.round((cartSubtotalCents / paymentConfig.freeShippingThresholdCents) * 100),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Step Progress */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DFD7] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#5D5B55]">
            <span className="font-semibold text-[#1E40AF]">1. Shopping Cart</span>
            <span aria-hidden="true">→</span>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="hover:text-[#171715] cursor-pointer"
            >
              2. Checkout
            </button>
            <span aria-hidden="true">→</span>
            <span>3. Confirmation</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#171715]">
            Your Shopping Cart
          </h1>
        </div>

        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5D5B55] hover:text-[#171715] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Continue Shopping
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="p-14 rounded-2xl bg-white border border-[#E2DFD7] text-center space-y-4">
          <ShoppingBag className="w-10 h-10 mx-auto text-[#5D5B55]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#171715]">
            Your shopping cart is empty
          </h2>
          <p className="text-sm text-[#5D5B55] max-w-md mx-auto">
            Browse our Women&apos;s, Men&apos;s, and Unisex collections to add pairs to your bag.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/women')}
              className="px-5 py-2.5 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Shop Women&apos;s
            </button>
            <button
              type="button"
              onClick={() => navigate('/men')}
              className="px-5 py-2.5 rounded-lg border border-[#E2DFD7] bg-[#F6F5F1] text-[#171715] text-sm font-medium hover:bg-[#ECEAE3] transition-colors cursor-pointer"
            >
              Shop Men&apos;s
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            <div className="p-4 rounded-xl bg-white border border-[#E2DFD7] space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs font-medium">
                <span className="inline-flex items-center gap-2 text-[#171715]">
                  <Truck className="w-4 h-4 text-[#3F624D]" aria-hidden="true" />
                  {amountToFreeShipping === 0 ? (
                    <span className="text-[#3F624D]">Free express shipping unlocked</span>
                  ) : (
                    <span className="tabular-nums">
                      Add {formatPrice(amountToFreeShipping)} more for free express shipping ($150+)
                    </span>
                  )}
                </span>
                <span className="tabular-nums text-[#5D5B55]">{progressPct}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#ECEAE3] overflow-hidden">
                <div
                  className="h-full bg-[#3F624D] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              {cart.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.selectedSize}-${item.selectedColor}`}
                  className="p-4 sm:p-5 rounded-xl bg-white border border-[#E2DFD7] flex flex-col sm:flex-row gap-4 sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${item.slug}`)}
                    className="w-full sm:w-28 aspect-[4/3] rounded-lg overflow-hidden bg-[#ECEAE3] border border-[#E2DFD7] shrink-0 cursor-pointer"
                  >
                    <ProductMedia
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#5D5B55]">{item.category}</p>
                        <button
                          type="button"
                          onClick={() => navigate(`/product/${item.slug}`)}
                          className="text-base font-semibold text-[#171715] hover:text-[#1E40AF] text-left cursor-pointer"
                        >
                          {item.name}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(idx)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="inline-flex items-center gap-1 text-xs text-[#5D5B55] hover:text-red-700 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>

                    <p className="text-xs text-[#5D5B55]">
                      Size: <strong className="text-[#171715] font-medium">{item.selectedSize}</strong> · Color:{' '}
                      <strong className="text-[#171715] font-medium">{item.selectedColor}</strong>
                    </p>

                    <div className="pt-2 flex items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-[#E2DFD7] rounded-lg bg-[#F6F5F1]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(idx, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center text-[#171715] hover:bg-[#ECEAE3] rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(idx, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center text-[#171715] hover:bg-[#ECEAE3] rounded-r-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold text-[#171715] tabular-nums">
                          {formatPrice(item.priceCents * item.quantity)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-xs text-[#5D5B55] tabular-nums">
                            {formatPrice(item.priceCents)} each
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 text-xs text-[#5D5B55]">
              <span>
                {cartCount} {cartCount === 1 ? 'item' : 'items'} in cart
              </span>
              <button
                type="button"
                onClick={clearCart}
                className="text-red-700 hover:underline cursor-pointer"
              >
                Clear cart
              </button>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-[#E2DFD7] rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-xl font-bold text-[#171715]">Order Summary</h2>

            <div className="space-y-3 text-sm border-b border-[#E2DFD7] pb-4">
              <div className="flex justify-between text-[#5D5B55]">
                <span>Subtotal ({cartCount} items)</span>
                <span className="font-medium text-[#171715] tabular-nums">
                  {formatPrice(cartSubtotalCents)}
                </span>
              </div>
              <div className="flex justify-between text-[#5D5B55]">
                <span>Estimated Shipping</span>
                <span className="font-medium text-[#171715] tabular-nums">
                  {shippingCents === 0 ? 'Free' : formatPrice(shippingCents)}
                </span>
              </div>
            </div>

            <div className="flex justify-between text-base font-bold text-[#171715]">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(totalCents)}</span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full min-h-[46px] px-6 rounded-lg bg-[#171715] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {!user && (
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                className="w-full py-2.5 px-4 rounded-lg border border-[#E2DFD7] text-xs font-medium text-[#171715] hover:bg-[#ECEAE3] transition-colors cursor-pointer"
              >
                Sign in with Google to save order history
              </button>
            )}

            <p className="text-xs text-[#5D5B55] leading-relaxed">
              Supports Cash on Delivery, Credit/Debit Cards, and Online Payment Gateways at checkout.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
};
