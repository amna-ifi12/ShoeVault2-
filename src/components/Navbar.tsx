import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';

export const Navbar: React.FC = () => {
  const { path, navigate, cartCount, setAccountOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (e: React.MouseEvent, to: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate(to);
  };

  const navLinkClass = (active: boolean) =>
    `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] rounded-sm ${
      active
        ? 'text-[#171715] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#1E40AF]'
        : 'text-[#5D5B55] hover:text-[#171715]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F6F5F1]/95 backdrop-blur-md border-b border-[#E2DFD7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLink(e, '/')}
          className="font-display text-xl font-bold tracking-tight text-[#171715] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] rounded-sm"
        >
          ShoeVault
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          <a href="/" onClick={(e) => handleLink(e, '/')} className={navLinkClass(path === '/')}>
            Home
          </a>
          <a
            href="/women"
            onClick={(e) => handleLink(e, '/women')}
            className={navLinkClass(path === '/women')}
          >
            Women
          </a>
          <a
            href="/men"
            onClick={(e) => handleLink(e, '/men')}
            className={navLinkClass(path === '/men')}
          >
            Men
          </a>
          <a
            href="/shop"
            onClick={(e) => handleLink(e, '/shop')}
            className={navLinkClass(path === '/shop' || path.startsWith('/product/'))}
          >
            Collection
          </a>
          <a
            href="/checkout"
            onClick={(e) => handleLink(e, '/checkout')}
            className={navLinkClass(path === '/checkout')}
          >
            Checkout
          </a>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] focus-visible:ring-offset-2 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2DFD7] text-[#171715] hover:bg-[#ECEAE3] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2DFD7] bg-[#F6F5F1] px-4 py-4 space-y-1.5">
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="block py-2.5 px-3 rounded-lg text-base font-medium text-[#171715] hover:bg-[#ECEAE3]"
          >
            Home
          </a>
          <a
            href="/women"
            onClick={(e) => handleLink(e, '/women')}
            className="block py-2.5 px-3 rounded-lg text-base font-medium text-[#171715] hover:bg-[#ECEAE3]"
          >
            Women
          </a>
          <a
            href="/men"
            onClick={(e) => handleLink(e, '/men')}
            className="block py-2.5 px-3 rounded-lg text-base font-medium text-[#171715] hover:bg-[#ECEAE3]"
          >
            Men
          </a>
          <a
            href="/shop"
            onClick={(e) => handleLink(e, '/shop')}
            className="block py-2.5 px-3 rounded-lg text-base font-medium text-[#171715] hover:bg-[#ECEAE3]"
          >
            All Collection
          </a>
          <a
            href="/cart"
            onClick={(e) => handleLink(e, '/cart')}
            className="block py-2.5 px-3 rounded-lg text-base font-medium text-[#171715] hover:bg-[#ECEAE3]"
          >
            Shopping Cart ({cartCount})
          </a>
          <a
            href="/checkout"
            onClick={(e) => handleLink(e, '/checkout')}
            className="block py-2.5 px-3 rounded-lg text-base font-medium text-[#171715] hover:bg-[#ECEAE3]"
          >
            Checkout
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setAccountOpen(true);
            }}
            className="w-full text-left py-2.5 px-3 rounded-lg text-base font-medium text-[#5D5B55] hover:bg-[#ECEAE3]"
          >
            Account & Order History
          </button>
        </div>
      )}
    </header>
  );
};
