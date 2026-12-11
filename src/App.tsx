import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { AccountModal } from './components/AccountModal.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ShopPage } from './pages/ShopPage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { CartPage } from './pages/CartPage.tsx';
import { CheckoutPage } from './pages/CheckoutPage.tsx';

const StorefrontRouter: React.FC = () => {
  const { path, toastMessage } = useStore();

  let pageView: React.ReactNode;
  if (path === '/women') {
    pageView = <ShopPage presetGender="Women" />;
  } else if (path === '/men') {
    pageView = <ShopPage presetGender="Men" />;
  } else if (path === '/shop') {
    pageView = <ShopPage />;
  } else if (path.startsWith('/product/')) {
    const slug = decodeURIComponent(path.slice('/product/'.length).replace(/\/+$/, ''));
    pageView = <ProductDetailPage slug={slug} />;
  } else if (path === '/cart') {
    pageView = <CartPage />;
  } else if (path === '/checkout') {
    pageView = <CheckoutPage />;
  } else {
    pageView = <HomePage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F1] text-[#171715]">
      <Navbar />
      <main className="flex-1">{pageView}</main>
      <Footer />
      <AccountModal />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#171715] text-white text-sm font-medium shadow-lg border border-white/10"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <StorefrontRouter />
    </StoreProvider>
  );
}
