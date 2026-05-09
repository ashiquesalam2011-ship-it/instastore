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
        <h1 className="text-2xl sm:text-3xl font-bold mb-8">Orders</h1>
        <div className="glass-card p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center mx-auto mb-5">
            <Crown size={28} className="text-amber-400" />
          </div>
          <h2 className="text-xl font-bold mb-2">Pro Feature</h2>
          <p className="text-slate-400 text-sm mb-6 max-w-md mx-auto">
            Order tracking and management is available on the Pro plan. Upgrade to view and manage all your orders.
          </p>
          <Link href="/dashboard/billing" className="btn-primary">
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
      case 'paid': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'pending': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'failed': return 'text-red-400 bg-red-500/10 border-red-500/20';
      default: return 'text-slate-400 bg-white/5 border-white/10';
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Orders</h1>
          <p className="text-slate-400 text-sm mt-1">{orders.length} total orders</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by customer or product..."
          className="input-field pl-11"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <ClipboardList size={40} className="mx-auto text-slate-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
          <p className="text-slate-400 text-sm">Orders will appear here when customers make purchases.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-4">
                    <div className="flex items-center gap-2"><User size={12} /> Customer</div>
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-4">
                    <div className="flex items-center gap-2"><Package size={12} /> Product</div>
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-4">
                    <div className="flex items-center gap-2"><CreditCard size={12} /> Amount</div>
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-4">Payment</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-4">
                    <div className="flex items-center gap-2"><Calendar size={12} /> Date</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium">{order.customerName}</p>
                      <p className="text-xs text-slate-500">{order.customerPhone}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-300">{order.productName}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-indigo-400">₹{order.amount}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.paymentStatus)}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-400">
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
