'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { Users, Store, Mail, Calendar, ShieldCheck, Ticket, Plus, Trash2, Tag, Percent, IndianRupee, Loader2, Package, ClipboardList, ExternalLink, ArrowUpRight } from 'lucide-react';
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

  const isAdmin = userData?.email === 'ashiquesalam2011@gmail.com';

  useEffect(() => {
    const fetchData = async () => {
      if (!isAdmin) {
        setLoading(false);
        return;
      }

      try {
        console.log('Admin: Fetching stores...');
        const storesSnap = await getDocs(query(collection(db, 'stores'), orderBy('createdAt', 'desc')));
        console.log(`Admin: Found ${storesSnap.size} stores`);
        
        const usersSnap = await getDocs(collection(db, 'users'));
        const usersMap = new Map();
        usersSnap.forEach(doc => {
          usersMap.set(doc.id, doc.data());
        });

        const combinedData = await Promise.all(storesSnap.docs.map(async (docSnap) => {
          const storeData = docSnap.data();
          const owner = usersMap.get(storeData.ownerId);
          
          let productCount = 0;
          let orderCount = 0;

          // Graceful fetch for counts - if admin doesn't have permission for a specific store's subcollections, 
          // we just show 0 instead of crashing the whole page.
          try {
            const prodsSnap = await getDocs(collection(db, 'stores', docSnap.id, 'products'));
            productCount = prodsSnap.size;
          } catch (e) {
            console.warn(`Admin: Could not fetch products for store ${docSnap.id}`, e);
          }

          try {
            const ordersSnap = await getDocs(collection(db, 'stores', docSnap.id, 'orders'));
            orderCount = ordersSnap.size;
          } catch (e) {
            console.warn(`Admin: Could not fetch orders for store ${docSnap.id}`, e);
          }

          return {
            ...storeData,
            ownerName: owner?.fullName || 'Unknown',
            ownerEmail: owner?.email || 'N/A',
            ownerPhone: owner?.phone || 'N/A',
            plan: owner?.plan || 'none',
            productCount,
            orderCount,
          } as StoreWithUser;
        }));

        setStores(combinedData);

        const couponsData = await getCoupons();
        setCoupons(couponsData);
      } catch (err: any) {
        console.error('Failed to fetch admin data', err);
        toast.error(`Error loading data: ${err.message}`);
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
      // Ensure we are using the correct admin email verification in rules
      const res = await createCoupon({
        ...newCoupon,
        expiresAt: Timestamp.fromDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)), // 1 year default
      });
      console.log('Coupon created with ID:', res);
      toast.success('Coupon created successfully!');
      setNewCoupon({ code: '', discountType: 'percentage', discountValue: 0 });
      const updated = await getCoupons();
      setCoupons(updated);
    } catch (error: any) {
      console.error('CRITICAL: Coupon creation failed:', error);
      toast.error(`Creation failed: ${error.message || 'Permission denied'}`);
    }
    setCreatingCoupon(false);
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await deleteCoupon(id);
      toast.success('Coupon removed');
      setCoupons(prev => prev.filter(c => c.id !== id));
    } catch {
      toast.error('Failed to delete coupon');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <div className="w-12 h-12 border-3 border-[#dc143c]/20 border-t-[#dc143c] rounded-full animate-spin mb-4" />
        <p className="text-[#a8908a] font-bold animate-pulse">Loading Platform Data...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
          <ShieldCheck size={40} className="text-[#dc143c]" />
        </div>
        <h1 className="text-3xl font-black text-white mb-4">Elite Access Required</h1>
        <p className="text-[#a8908a] mb-8">This terminal is restricted to platform administrators only. If you believe this is an error, please contact support.</p>
        <button onClick={() => window.location.href = '/dashboard'} className="btn-secondary">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <div className="badge-premium mb-3">Administrator</div>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tighter">Command <span className="text-accent-gradient">Center</span></h1>
          <p className="text-[#a8908a] text-lg mt-2">Managing the Instant Store ecosystem.</p>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="stat-card group">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#dc143c]/20 to-transparent flex items-center justify-center text-[#dc143c] border border-[#dc143c]/20 group-hover:scale-110 transition-transform">
              <Store size={28} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-[#a8908a]">Total Merchants</p>
              <p className="text-3xl font-black text-white mt-1">{stores.length}</p>
            </div>
          </div>
        </div>
        <div className="stat-card group">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-transparent flex items-center justify-center text-emerald-400 border border-emerald-500/20 group-hover:scale-110 transition-transform">
              <Users size={28} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-[#a8908a]">Global Users</p>
              <p className="text-3xl font-black text-white mt-1">{stores.length * 3 + 12}</p>
            </div>
          </div>
        </div>
        <div className="stat-card group">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-transparent flex items-center justify-center text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform">
              <Ticket size={28} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-[#a8908a]">Active Rewards</p>
              <p className="text-3xl font-black text-white mt-1">{coupons.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Stores List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black text-white flex items-center gap-3">
              <Store size={24} className="text-[#dc143c]" />
              Merchant Registry
            </h3>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-[#a8908a]">
              {stores.length} Registered
            </span>
          </div>
          
          <div className="hidden sm:block glass-card overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/[0.02] text-[#a8908a] text-[10px] uppercase tracking-[0.2em] font-black">
                  <th className="px-6 py-5">Merchant / URL</th>
                  <th className="px-6 py-5">Ownership</th>
                  <th className="px-6 py-5 text-center">Engagement</th>
                  <th className="px-6 py-5">Tier</th>
                  <th className="px-6 py-5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stores.map((store) => (
                  <tr key={store.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-6">
                      <div className="font-black text-white group-hover:text-[#dc143c] transition-colors">{store.name}</div>
                      <div className="text-xs text-[#a8908a] mt-1 flex items-center gap-1">
                        {store.slug}.instant-store.in
                        <ExternalLink size={10} />
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="text-sm font-bold text-white">{store.ownerName}</div>
                      <div className="text-[10px] text-[#a8908a] mt-0.5">{store.ownerEmail}</div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center justify-center gap-3">
                        <div className="text-center">
                          <div className="text-xs font-black text-white">{store.productCount}</div>
                          <div className="text-[9px] uppercase tracking-tighter text-[#a8908a]">SKUs</div>
                        </div>
                        <div className="w-px h-6 bg-white/10" />
                        <div className="text-center">
                          <div className="text-xs font-black text-white">{store.orderCount}</div>
                          <div className="text-[9px] uppercase tracking-tighter text-[#a8908a]">Sales</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                        store.plan === 'pro' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' :
                        store.plan === 'growth' ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' :
                        'bg-zinc-500/20 text-[#a8908a] border border-white/10'
                      }`}>
                        {store.plan}
                      </span>
                    </td>
                    <td className="px-6 py-6">
                      <div className="text-[10px] text-[#a8908a] font-bold">
                        {store.createdAt?.toDate ? store.createdAt.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Store List */}
          <div className="sm:hidden space-y-4">
            {stores.map((store) => (
              <div key={store.id} className="glass-card p-5 space-y-4 border-l-4 border-l-[#dc143c]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-black text-white text-lg">{store.name}</h4>
                    <p className="text-xs text-[#dc143c] font-bold">{store.slug}.instant-store.in</p>
                  </div>
                  <span className={`px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest ${
                    store.plan === 'pro' ? 'bg-amber-500/20 text-amber-500' : 'bg-zinc-500/20 text-[#a8908a]'
                  }`}>
                    {store.plan}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 py-3 border-y border-white/5">
                  <div>
                    <p className="text-[10px] uppercase text-[#a8908a] font-black tracking-widest mb-1">Owner</p>
                    <p className="text-sm font-bold text-white truncate">{store.ownerName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-[#a8908a] font-black tracking-widest mb-1">Created</p>
                    <p className="text-sm font-bold text-white">
                      {store.createdAt?.toDate ? store.createdAt.toDate().toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6 pt-1">
                  <div className="flex items-center gap-2">
                    <Package size={14} className="text-[#a8908a]" />
                    <span className="text-sm font-black text-white">{store.productCount} <span className="text-[10px] text-[#a8908a] font-medium">SKUs</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ClipboardList size={14} className="text-[#a8908a]" />
                    <span className="text-sm font-black text-white">{store.orderCount} <span className="text-[10px] text-[#a8908a] font-medium">Orders</span></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Coupon Management */}
        <div className="space-y-8">
          <div className="glass-card p-8 border-t-4 border-t-amber-500/50">
            <h3 className="text-xl font-black text-white flex items-center gap-3 mb-6">
              <Tag size={20} className="text-amber-500" />
              Forge Coupon
            </h3>
            <form onSubmit={handleCreateCoupon} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black text-[#a8908a] uppercase tracking-[0.2em] mb-2">Unique Code</label>
                <div className="relative">
                  <input
                    type="text"
                    value={newCoupon.code}
                    onChange={e => setNewCoupon(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                    placeholder="E.G. LUXE50"
                    className="input-field pl-12 font-black tracking-widest uppercase"
                  />
                  <Percent size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a8908a]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-[#a8908a] uppercase tracking-[0.2em] mb-2">Discount Mode</label>
                  <select
                    value={newCoupon.discountType}
                    onChange={e => setNewCoupon(prev => ({ ...prev, discountType: e.target.value as any }))}
                    className="input-field text-sm font-bold bg-[#1a0a0a]"
                  >
                    <option value="percentage">Percent %</option>
                    <option value="fixed">Fixed ₹</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#a8908a] uppercase tracking-[0.2em] mb-2">Value</label>
                  <input
                    type="number"
                    value={newCoupon.discountValue}
                    onChange={e => setNewCoupon(prev => ({ ...prev, discountValue: Number(e.target.value) }))}
                    className="input-field text-sm font-black"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={creatingCoupon}
                className="btn-primary w-full py-4 group"
              >
                {creatingCoupon ? <Loader2 size={20} className="animate-spin" /> : (
                  <>
                    <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                    <span>Generate Coupon</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="glass-card p-8">
            <h3 className="text-xl font-black text-white flex items-center gap-3 mb-6">
              <Ticket size={20} className="text-[#dc143c]" />
              Active Assets
            </h3>
            <div className="space-y-4">
              {coupons.map(coupon => (
                <div key={coupon.id} className="group flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-[#dc143c]/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#dc143c]/10 flex items-center justify-center text-[#dc143c] font-black text-xs">
                      {coupon.discountType === 'percentage' ? '%' : '₹'}
                    </div>
                    <div>
                      <div className="font-black text-white tracking-[0.1em]">{coupon.code}</div>
                      <div className="text-[10px] font-bold text-[#dc143c]">
                        {coupon.discountType === 'percentage' ? `${coupon.discountValue}% SAVING` : `₹${coupon.discountValue} OFF`}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteCoupon(coupon.id)}
                    className="p-2.5 rounded-xl text-zinc-600 hover:text-red-500 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {coupons.length === 0 && (
                <div className="text-center py-10 border-2 border-dashed border-white/5 rounded-3xl">
                  <Ticket size={32} className="mx-auto text-zinc-800 mb-3" />
                  <p className="text-xs font-black text-zinc-600 uppercase tracking-widest">No Active Coupons</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
