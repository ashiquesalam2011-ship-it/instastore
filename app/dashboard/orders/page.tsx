'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getOrders, OrderData } from '@/lib/store-operations';
import { ClipboardList, Crown, Calendar, User, Package, CreditCard, Search } from 'lucide-react';
import Link from 'next/link';

export default function OrdersPage() {
  const { userData } = useAuth();
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const isPro = userData?.plan === 'pro';

  useEffect(() => {
    const fetchOrders = async () => {
      if (userData?.storeId && isPro) {
        try {
          const data = await getOrders(userData.storeId);
          setOrders(data);
        } catch {
          // Handle error silently
        }
      }
      setLoading(false);
    };
    fetchOrders();
  }, [userData, isPro]);

  if (!isPro) {
    return (
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold mb-8 text-[var(--fg-primary)] uppercase tracking-tight">Orders</h1>
        <div className="card p-12 text-center bg-white border-[var(--border-color)]">
          <div className="w-16 h-16 rounded-lg bg-[var(--accent-amber-light)] border border-[#D97706]/20 flex items-center justify-center mx-auto mb-5">
            <Crown size={28} className="text-[#D97706] animate-pulse" />
          </div>
          <h2 className="text-xl font-bold mb-2 text-[var(--fg-primary)]">Pro Feature</h2>
          <p className="text-[var(--fg-secondary)] text-sm mb-6 max-w-md mx-auto font-bold">
            Order tracking and management is available on the Pro plan. Upgrade to view and manage all your orders.
          </p>
          <Link href="/dashboard/billing" className="btn-primary cursor-pointer inline-flex min-h-[44px] items-center justify-center px-6">
            Upgrade to Pro
          </Link>
        </div>
      </div>
    );
  }

  const filtered = orders.filter(o =>
    o.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.productName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'badge-success';
      case 'pending': return 'badge-warning';
      case 'failed': return 'badge-error';
      default: return 'badge-neutral';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg-primary)] uppercase tracking-tight">Orders</h1>
          <p className="text-[var(--fg-secondary)] text-sm mt-1 font-bold">{orders.length} total orders</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--fg-muted)]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by customer or product..."
          className="input-field pl-11 font-bold w-full"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-2 border-[var(--border-color)] border-t-[var(--accent-indigo)] rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center bg-white border-[var(--border-color)]">
          <ClipboardList size={40} className="mx-auto text-[var(--fg-muted)] mb-4" />
          <h3 className="text-lg font-bold text-[var(--fg-primary)] mb-2">No orders yet</h3>
          <p className="text-[var(--fg-secondary)] text-sm font-bold">Orders will appear here when customers make purchases.</p>
        </div>
      ) : (
        <div className="card overflow-hidden bg-white border-[var(--border-color)] !p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-color)] bg-[var(--bg-surface)]">
                  <th className="text-xs font-bold text-[var(--fg-secondary)] uppercase tracking-wider px-5 py-4">
                    <div className="flex items-center gap-2"><User size={12} /> Customer & Address</div>
                  </th>
                  <th className="text-xs font-bold text-[var(--fg-secondary)] uppercase tracking-wider px-5 py-4">
                    <div className="flex items-center gap-2"><Package size={12} /> Product Details</div>
                  </th>
                  <th className="text-xs font-bold text-[var(--fg-secondary)] uppercase tracking-wider px-5 py-4">
                    <div className="flex items-center gap-2"><CreditCard size={12} /> Amount</div>
                  </th>
                  <th className="text-xs font-bold text-[var(--fg-secondary)] uppercase tracking-wider px-5 py-4">Method & Status</th>
                  <th className="text-xs font-bold text-[var(--fg-secondary)] uppercase tracking-wider px-5 py-4">
                    <div className="flex items-center gap-2"><Calendar size={12} /> Date</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} className="border-b border-[var(--border-color)] last:border-0 hover:bg-[var(--bg-surface)] transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-[var(--fg-primary)]">{order.customerName}</p>
                      <p className="text-xs text-[var(--fg-muted)] font-bold">{order.customerPhone}</p>
                      {order.customerAddress && (
                        <p className="text-[11px] text-[var(--fg-secondary)] mt-1 line-clamp-1 max-w-xs font-normal">
                          {order.customerAddress}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm font-bold text-[var(--fg-secondary)] max-w-xs">
                      <p className="line-clamp-2">{order.productName}</p>
                    </td>
                    <td className="px-5 py-4 text-sm font-extrabold text-[var(--accent-indigo)] font-mono-ui">₹{order.amount}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1 items-start">
                        <span className={`badge ${getStatusColor(order.paymentStatus)}`}>
                          {order.paymentStatus}
                        </span>
                        {order.paymentMethod === 'cod' ? (
                          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                            💵 COD
                          </span>
                        ) : order.paymentMethod === 'upi' ? (
                          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 border border-indigo-200">
                            ⚡ UPI
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm font-bold text-[var(--fg-muted)] font-mono-ui">
                      {order.createdAt?.toDate?.()?.toLocaleDateString() || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
