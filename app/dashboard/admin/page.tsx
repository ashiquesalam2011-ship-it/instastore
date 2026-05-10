'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { Users, Store, Mail, Calendar, ShieldCheck, Ticket, Plus, Trash2, Tag, Percent, IndianRupee, Loader2, Package, ClipboardList } from 'lucide-react';
import { createCoupon, getCoupons, deleteCoupon, CouponData } from '@/lib/admin-operations';
import toast from 'react-hot-toast';
import { Timestamp } from 'firebase/firestore';

interface StoreWithUser {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  ownerName?: string;
  ownerEmail?: string;
  ownerPhone?: string;
  plan?: string;
  createdAt?: any;
  productCount?: number;
  orderCount?: number;
}

export default function AdminPage() {
  const { userData } = useAuth();
  const [stores, setStores] = useState<StoreWithUser[]>([]);
  const [coupons, setCoupons] = useState<CouponData[]>([]);
  const [loading, setLoading] = useState(true);
  const [creatingCoupon, setCreatingCoupon] = useState(false);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: 0,
  });

  // Simple protection: only a specific email or role can see this
  // For now, I'll let the user see it if they are logged in, 
  // but you should restrict this to your email specifically.
  const isAdmin = userData?.email === 'ashiquesalam2011@gmail.com'; // Adjust this to your email

  useEffect(() => {
    const fetchData = async () => {
      if (!isAdmin) {
        setLoading(false);
        return;
      }

      try {
        const storesSnap = await getDocs(query(collection(db, 'stores'), orderBy('createdAt', 'desc')));
        const usersSnap = await getDocs(collection(db, 'users'));
        
        const usersMap = new Map();
        usersSnap.forEach(doc => {
          usersMap.set(doc.id, doc.data());
        });

        const combinedData = await Promise.all(storesSnap.docs.map(async (docSnap) => {
          const storeData = docSnap.data();
          const owner = usersMap.get(storeData.ownerId);
          
          // Fetch counts (Note: for large data, this should be a cloud function or cached)
          const prodsSnap = await getDocs(collection(db, 'stores', docSnap.id, 'products'));
          const ordersSnap = await getDocs(collection(db, 'stores', docSnap.id, 'orders'));

          return {
            ...storeData,
            ownerName: owner?.fullName || 'Unknown',
            ownerEmail: owner?.email || 'N/A',
            ownerPhone: owner?.phone || 'N/A',
            plan: owner?.plan || 'none',
            productCount: prodsSnap.size,
            orderCount: ordersSnap.size,
          } as StoreWithUser;
        }));

        setStores(combinedData);

        const couponsData = await getCoupons();
        setCoupons(couponsData);
      } catch (err) {
        console.error('Failed to fetch admin data', err);
      }
      setLoading(false);
    };

    fetchData();
  }, [isAdmin]);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code || newCoupon.discountValue <= 0) {
      toast.error('Please enter a valid code and value');
      return;
    }
    setCreatingCoupon(true);
    try {
      console.log('Creating coupon:', newCoupon);
      const res = await createCoupon({
        ...newCoupon,
        expiresAt: Timestamp.fromDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)), // 1 year default
      });
      console.log('Coupon created with ID:', res);
      toast.success('Coupon created!');
      setNewCoupon({ code: '', discountType: 'percentage', discountValue: 0 });
      const updated = await getCoupons();
      setCoupons(updated);
    } catch (error: any) {
      console.error('Failed to create coupon:', error);
      toast.error(`Failed to create coupon: ${error.message || 'Unknown error'}`);
    }
    setCreatingCoupon(false);
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await deleteCoupon(id);
      toast.success('Coupon deleted');
      setCoupons(prev => prev.filter(c => c.id !== id));
    } catch {
      toast.error('Failed to delete coupon');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ShieldCheck size={48} className="text-red-500 mb-4" />
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-zinc-400 mt-2">Only administrators can view this page.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-zinc-400 text-sm mt-1">Overview of all stores and platform growth</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Store size={24} />
          </div>
          <div>
            <p className="text-sm text-zinc-400">Total Stores</p>
            <p className="text-2xl font-bold">{stores.length}</p>
          </div>
        </div>
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-zinc-400">Total Users</p>
            <p className="text-2xl font-bold">{stores.length}</p> {/* Approximate for now */}
          </div>
        </div>
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
            <Ticket size={24} />
          </div>
          <div>
            <p className="text-sm text-zinc-400">Active Coupons</p>
            <p className="text-2xl font-bold">{coupons.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stores List */}
        <div className="lg:col-span-2 glass-card overflow-hidden">
          <div className="p-6 border-b border-white/5 bg-white/5">
            <h3 className="font-bold flex items-center gap-2">
              <Store size={18} className="text-indigo-400" />
              All Stores ({stores.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-zinc-400 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Store Details</th>
                  <th className="px-6 py-4 font-semibold">Owner Info</th>
                  <th className="px-6 py-4 font-semibold">Stats</th>
                  <th className="px-6 py-4 font-semibold">Plan</th>
                  <th className="px-6 py-4 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stores.map((store) => (
                  <tr key={store.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold">{store.name}</div>
                      <div className="text-xs text-zinc-500">{store.slug}.instant-store.in</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Users size={14} className="text-zinc-500" />
                        <span className="text-sm font-medium">{store.ownerName}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Mail size={12} className="text-zinc-500" />
                        <span className="text-xs text-zinc-400">{store.ownerEmail}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-zinc-400 flex items-center gap-1">
                          <Package size={10} /> {store.productCount} Products
                        </span>
                        <span className="text-xs text-zinc-400 flex items-center gap-1">
                          <ClipboardList size={10} /> {store.orderCount} Orders
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                        store.plan === 'pro' ? 'bg-amber-500/20 text-amber-500' :
                        store.plan === 'growth' ? 'bg-emerald-500/20 text-emerald-500' :
                        'bg-zinc-500/20 text-zinc-500'
                      }`}>
                        {store.plan}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <Calendar size={12} />
                        {store.createdAt?.toDate ? store.createdAt.toDate().toLocaleDateString() : 'N/A'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {/* Coupon Management */}
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-bold flex items-center gap-2 mb-4">
              <Tag size={18} className="text-amber-400" />
              Add New Coupon
            </h3>
            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-500 uppercase mb-1.5">Coupon Code</label>
                <input
                  type="text"
                  value={newCoupon.code}
                  onChange={e => setNewCoupon(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                  placeholder="FRIENDS"
                  className="input-field text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-500 uppercase mb-1.5">Type</label>
                  <select
                    value={newCoupon.discountType}
                    onChange={e => setNewCoupon(prev => ({ ...prev, discountType: e.target.value as any }))}
                    className="input-field text-sm"
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-500 uppercase mb-1.5">Value</label>
                  <input
                    type="number"
                    value={newCoupon.discountValue}
                    onChange={e => setNewCoupon(prev => ({ ...prev, discountValue: Number(e.target.value) }))}
                    className="input-field text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={creatingCoupon}
                className="btn-primary w-full text-sm"
              >
                {creatingCoupon ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                Create Coupon
              </button>
            </form>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-bold flex items-center gap-2 mb-4">
              <Ticket size={18} className="text-indigo-400" />
              Active Coupons
            </h3>
            <div className="space-y-3">
              {coupons.map(coupon => (
                <div key={coupon.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                  <div>
                    <div className="font-bold text-sm tracking-widest">{coupon.code}</div>
                    <div className="text-xs text-zinc-500">
                      {coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteCoupon(coupon.id)}
                    className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {coupons.length === 0 && (
                <p className="text-center text-xs text-zinc-500 py-4">No coupons yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
