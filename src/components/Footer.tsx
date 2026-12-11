import React from 'react';
import { useStore } from '../context/StoreContext.tsx';

export const Footer: React.FC = () => {
  const { navigate, setAccountOpen } = useStore();

  const go = (e: React.MouseEvent, to: string) => {
    e.preventDefault();
    navigate(to);
  };

  return (
    <footer className="border-t border-[#E2DFD7] bg-[#ECEAE3]/60 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1 space-y-3">
            <a
              href="/"
              onClick={(e) => go(e, '/')}
              className="font-display text-xl font-bold tracking-tight text-[#171715]"
            >
              ShoeVault
            </a>
            <p className="text-sm text-[#5D5B55] leading-relaxed">
              Modern footwear designed for movement, clean proportions, and everyday versatility.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171715] mb-3">
              Storefront
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5D5B55]">
              <li>
                <a href="/" onClick={(e) => go(e, '/')} className="hover:text-[#171715] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/women" onClick={(e) => go(e, '/women')} className="hover:text-[#171715] transition-colors">
                  Women&apos;s Collection
                </a>
              </li>
              <li>
                <a href="/men" onClick={(e) => go(e, '/men')} className="hover:text-[#171715] transition-colors">
                  Men&apos;s Collection
                </a>
              </li>
              <li>
                <a href="/shop" onClick={(e) => go(e, '/shop')} className="hover:text-[#171715] transition-colors">
                  All Footwear
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171715] mb-3">
              Shopping & Orders
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5D5B55]">
              <li>
                <a href="/cart" onClick={(e) => go(e, '/cart')} className="hover:text-[#171715] transition-colors">
                  Shopping Cart
                </a>
              </li>
              <li>
                <a href="/checkout" onClick={(e) => go(e, '/checkout')} className="hover:text-[#171715] transition-colors">
                  Checkout
                </a>
              </li>
              <li>
                <a href="/shop?saved=1" onClick={(e) => go(e, '/shop?saved=1')} className="hover:text-[#171715] transition-colors">
                  Saved Wishlist
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setAccountOpen(true)}
                  className="hover:text-[#171715] transition-colors cursor-pointer"
                >
                  Account & Order History
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171715] mb-3">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5D5B55]">
              <li>Free express shipping over $150</li>
              <li>Cash on Delivery & Card Checkout</li>
              <li>30-day unworn exchange policy</li>
              <li>hello@shoevault.store</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E2DFD7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5D5B55]">
          <p>© {new Date().getFullYear()} ShoeVault Footwear Studio. All rights reserved.</p>
          <p>Men · Women · Unisex Collections</p>
        </div>
      </div>
    </footer>
  );
};
