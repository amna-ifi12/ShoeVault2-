import React, { useEffect, useState } from 'react';
import { LogOut, Package, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { formatPrice, type OrderRecord } from '../types/shop.ts';

export const AccountModal: React.FC = () => {
  const { isAccountOpen, setAccountOpen, user, signIn, signOutUser, navigate } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAccountOpen || !user) return;
    let active = true;
    setLoading(true);
    setError(null);
    authFetch('/api/orders/mine')
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to fetch orders');
        return (await res.json()) as { orders: OrderRecord[] };
      })
      .then((data) => {
        if (active) setOrders(data.orders);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load order history');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAccountOpen, user]);

  if (!isAccountOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setAccountOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-white border border-[#E2DFD7] rounded-2xl shadow-xl overflow-hidden max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E2DFD7] flex items-center justify-between">
          <h2 id="account-modal-title" className="font-display text-lg font-semibold text-[#171715]">
            ShoeVault Account & Orders
          </h2>
          <button
            type="button"
            onClick={() => setAccountOpen(false)}
            aria-label="Close account modal"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5D5B55] hover:bg-[#ECEAE3] hover:text-[#171715] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {!user ? (
            <div className="space-y-4">
              <p className="text-sm text-[#5D5B55] leading-relaxed">
                Sign in with Google to sync your saved footwear wishlist across devices and track your
                ShoeVault order history. Guest checkout is always available without an account.
              </p>
              <button
                type="button"
                onClick={() => void signIn()}
                className="w-full py-3 px-5 rounded-lg bg-[#171715] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E2DFD7]">
                <div>
                  <p className="text-sm font-semibold text-[#171715]">
                    {user.displayName || 'ShoeVault Member'}
                  </p>
                  <p className="text-xs text-[#5D5B55]">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2DFD7] text-xs font-medium text-[#171715] hover:bg-[#ECEAE3] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#171715]">Your Orders</h3>

                {loading && <p className="text-sm text-[#5D5B55]">Loading your orders...</p>}
                {error && <p className="text-sm text-red-700">{error}</p>}

                {!loading && !error && orders.length === 0 && (
                  <div className="py-8 text-center border border-dashed border-[#E2DFD7] rounded-xl space-y-2">
                    <Package className="w-6 h-6 mx-auto text-[#5D5B55]" />
                    <p className="text-sm text-[#5D5B55]">No orders placed under this account yet.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate('/shop');
                      }}
                      className="text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer"
                    >
                      Explore Collection
                    </button>
                  </div>
                )}

                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-[#171715]">
                        {order.orderNumber}
                      </span>
                      <span className="text-xs font-medium text-[#3F624D] capitalize">
                        {order.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-[#5D5B55] flex items-center justify-between">
                      <span>
                        {order.items?.length || 0} item(s) · {order.city}
                      </span>
                      <span className="font-semibold text-[#171715] tabular-nums">
                        {formatPrice(order.totalCents)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
