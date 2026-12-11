import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';
import type { CartItem, Product } from '../types/shop.ts';

const CART_STORAGE_KEY = 'shoevault_cart_v1';
const WISHLIST_STORAGE_KEY = 'shoevault_wishlist_v1';
const RECENT_STORAGE_KEY = 'shoevault_recent_v1';

interface StoreContextValue {
  path: string;
  searchParams: URLSearchParams;
  navigate: (to: string) => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotalCents: number;
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  updateCartQuantity: (index: number, quantity: number) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  wishlistIds: number[];
  toggleWishlist: (productId: number) => Promise<void>;
  isWishlisted: (productId: number) => boolean;
  recentSlugs: string[];
  recordViewedSlug: (slug: string) => void;
  user: User | null;
  authReady: boolean;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  isAccountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locationState, setLocationState] = useState<{ path: string; search: string }>(() => ({
    path: window.location.pathname || '/',
    search: window.location.search || '',
  }));

  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorageJson<CartItem[]>(CART_STORAGE_KEY, []),
  );
  const [wishlistIds, setWishlistIds] = useState<number[]>(() =>
    readStorageJson<number[]>(WISHLIST_STORAGE_KEY, []),
  );
  const [recentSlugs, setRecentSlugs] = useState<string[]>(() =>
    readStorageJson<string[]>(RECENT_STORAGE_KEY, []),
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAccountOpen, setAccountOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentSlugs));
    } catch {
      // ignore storage quota errors
    }
  }, [recentSlugs]);

  useEffect(() => {
    const handlePop = () => {
      setLocationState({
        path: window.location.pathname || '/',
        search: window.location.search || '',
      });
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        try {
          await authFetch('/api/auth/sync', { method: 'POST' });
          const localWishlist = readStorageJson<number[]>(WISHLIST_STORAGE_KEY, []);
          const mergeRes = await authFetch('/api/wishlist/merge', {
            method: 'POST',
            body: JSON.stringify({ productIds: localWishlist }),
          });
          if (mergeRes.ok) {
            const data = (await mergeRes.json()) as { productIds: number[] };
            setWishlistIds(data.productIds);
          }
        } catch {
          // keep local wishlist if network sync temporarily unavailable
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    if (url.pathname !== window.location.pathname || url.search !== window.location.search) {
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
    }
    setLocationState({ path: url.pathname, search: url.search });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToCart = useCallback(
    (product: Product, size: string, color: string, quantity = 1) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.selectedSize === size &&
            item.selectedColor === color,
        );
        if (idx >= 0) {
          const next = [...prev];
          const existing = next[idx];
          next[idx] = {
            ...existing,
            quantity: Math.min(existing.quantity + quantity, product.stockCount),
            maxStock: product.stockCount,
          };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            category: product.category,
            priceCents: product.priceCents,
            image: product.imagesJson[0] ?? '',
            selectedSize: size,
            selectedColor: color,
            quantity: Math.min(quantity, product.stockCount),
            maxStock: product.stockCount,
          },
        ];
      });
      showToast(`Added ${product.name} (${size}) to bag`);
    },
    [showToast],
  );

  const updateCartQuantity = useCallback((index: number, quantity: number) => {
    setCart((prev) => {
      if (index < 0 || index >= prev.length) return prev;
      if (quantity <= 0) {
        return prev.filter((_, i) => i !== index);
      }
      const next = [...prev];
      next[index] = {
        ...next[index],
        quantity: Math.min(quantity, next[index].maxStock || 20),
      };
      return next;
    });
  }, []);

  const removeFromCart = useCallback((index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: number) => {
      const currentlySaved = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        currentlySaved ? prev.filter((id) => id !== productId) : [...prev, productId],
      );
      showToast(currentlySaved ? 'Removed from saved list' : 'Saved to your wishlist');

      if (user) {
        try {
          await authFetch('/api/wishlist/toggle', {
            method: 'POST',
            body: JSON.stringify({ productId }),
          });
        } catch {
          // Local wishlist stays accurate even if sync fails
        }
      }
    },
    [user, wishlistIds, showToast],
  );

  const isWishlisted = useCallback(
    (productId: number) => wishlistIds.includes(productId),
    [wishlistIds],
  );

  const recordViewedSlug = useCallback((slug: string) => {
    setRecentSlugs((prev) => [slug, ...prev.filter((s) => s !== slug)].slice(0, 6));
  }, []);

  const signIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      showToast('Signed in to ShoeVault');
    } catch (error) {
      console.error('Sign in failed:', error);
      showToast('Sign-in was cancelled or blocked.');
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await logOut();
    showToast('Signed out');
  }, [showToast]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotalCents = cart.reduce(
    (acc, item) => acc + item.priceCents * item.quantity,
    0,
  );

  return (
    <StoreContext.Provider
      value={{
        path: locationState.path,
        searchParams: new URLSearchParams(locationState.search),
        navigate,
        cart,
        cartCount,
        cartSubtotalCents,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlistIds,
        toggleWishlist,
        isWishlisted,
        recentSlugs,
        recordViewedSlug,
        user,
        authReady,
        signIn,
        signOutUser,
        isAccountOpen,
        setAccountOpen,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
