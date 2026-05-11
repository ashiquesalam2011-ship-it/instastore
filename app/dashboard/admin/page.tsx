'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getAllStores, getAllOrders, getAllProducts, updateCoupon, addCoupon, deleteCoupon, getCoupons, CouponData } from '@/lib/admin-operations';
import { 
  Users, ShoppingBag, CreditCard, Shield, Search, 
  ChevronRight, ArrowUpRight, ArrowDownRight, Package,
  Trash2, Plus, X, Loader2, Tag, RefreshCcw, Camera, Image as ImageIcon,
  CheckCircle2, Settings2, Layout
} from 'lucide-react';
import { uploadFile } from '@/lib/store-operations';
import { getPlatformSettings, updatePlatformSettings } from '@/lib/admin-operations';
import toast from 'react-hot-toast';

const ADMIN_EMAILS = ['ashiquesalam2011@gmail.com', 'ashiqueesalam2011@gmail.com', 'ashiqesalam2011@gmail.com'];
const ADMIN_PHONES = ['+917002386345', '7002386345'];

export default function AdminDashboard() {
  const { user, userData } = useAuth();
  const isAdmin = (user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase())) || 
                  (userData?.phone && ADMIN_PHONES.includes(userData.phone));
  
  const [stores, setStores] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<CouponData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [savingCoupon, setSavingCoupon] = useState(false);
  const [couponForm, setCouponForm] = useState({ code: '', discountValue: '', discountType: 'percentage' as 'percentage' | 'fixed' });
  const [platformSettings, setPlatformSettings] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'settings'>('overview');
  const [errorType, setErrorType] = useState<'none' | 'index' | 'auth' | 'other'>('none');
  const [fetchErrors, setFetchErrors] = useState<string[]>([]);

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const fetchData = async () => {
    setLoading(true);
    setFetchErrors([]);
    let storesData = [];
    let ordersData = [];
    let productsData = [];
    let couponsData = [];
    let settingsData = { dashboardPreview: null };

    try {
      try {
        storesData = await getAllStores();
        setStores(storesData);
      } catch (e: any) { 
        console.error("Stores Fetch Fail:", e); 
        setFetchErrors(prev => [...prev, `Stores: ${e.message || 'Unknown error'}`]);
      }

      try {
        ordersData = await getAllOrders();
        setOrders(ordersData);
      } catch (e: any) { 
        console.error("Orders Fetch Fail:", e); 
        setFetchErrors(prev => [...prev, `Orders: ${e.message || 'Unknown error'}`]);
      }

      try {
        productsData = await getAllProducts();
        setProducts(productsData);
      } catch (e: any) { 
        console.error("Products Fetch Fail:", e); 
        setFetchErrors(prev => [...prev, `Products: ${e.message || 'Unknown error'}`]);
      }

      try {
        couponsData = await getCoupons();
        setCoupons(couponsData);
      } catch (e: any) { 
        console.error("Coupons Fetch Fail:", e); 
        setFetchErrors(prev => [...prev, `Coupons: ${e.message || 'Unknown error'}`]);
      }

      try {
        const rawSettings: any = await getPlatformSettings();
        settingsData = rawSettings;
        setPlatformSettings(settingsData);
      } catch (e: any) { 
        console.error("Settings Fetch Fail:", e); 
        setFetchErrors(prev => [...prev, `Settings: ${e.message || 'Unknown error'}`]);
      }

      setErrorType('none');
    } catch (err: any) {
      console.error("Admin Global Error:", err);
      if (err.message?.includes('index') || err.code?.includes('failed-precondition')) {
        setErrorType('index');
      } else {
        setErrorType('other');
        toast.error('Partial error loading admin data');
      }
    }
    setLoading(false);
  };

  const handleAddCoupon = async () => {
    if (!couponForm.code || !couponForm.discountValue) {
      toast.error('Please fill all fields');
      return;
    }
    setSavingCoupon(true);
    try {
      const newCoupon = await addCoupon({
        code: couponForm.code.toUpperCase(),
        discountValue: Number(couponForm.discountValue),
        discountType: couponForm.discountType
      });
      setCoupons(prev => [...prev, newCoupon]);
      setShowCouponModal(false);
      setCouponForm({ code: '', discountValue: '', discountType: 'percentage' });
      toast.success('Coupon created successfully!');
    } catch (err) {
      console.error("Coupon Creation Error:", err);
      toast.error('Failed to create coupon');
    }
    setSavingCoupon(false);
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!confirm('Delete this coupon?')) return;
    try {
      await deleteCoupon(id);
      setCoupons(prev => prev.filter(c => c.id !== id));
      toast.success('Coupon deleted');
    } catch (err) {
      console.error("Coupon Delete Error:", err);
      toast.error('Failed to delete coupon');
    }
  };

  const handleUploadPreview = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile('platform', file);
      await updatePlatformSettings({ dashboardPreview: url });
      setPlatformSettings((prev: any) => ({ ...prev, dashboardPreview: url }));
      toast.success('Preview image updated!');
    } catch (err) {
      toast.error('Failed to upload image');
    }
    setUploading(false);
  };

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mb-6">
          <Shield size={32} className="text-red-500" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2 text-gradient">Access Denied</h1>
        <p className="text-[#a8908a] max-w-sm font-medium">Only the main administrator can access this panel.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">Admin Dashboard</h1>
          <div className="flex items-center gap-2 mt-1">
             <p className="text-xs md:text-sm font-medium text-[#a8908a]">Platform management overview</p>
             <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/40 font-mono">
                {user?.email}
             </span>
          </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button 
            onClick={() => setActiveTab(activeTab === 'overview' ? 'settings' : 'overview')} 
            className="btn-secondary flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 text-xs"
          >
            {activeTab === 'overview' ? <><Settings2 size={16} /> Platform Settings</> : <><Layout size={16} /> Overview</>}
          </button>
          <button onClick={() => setShowCouponModal(true)} className="btn-secondary flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 text-xs">
            <Tag size={16} /> Coupons
          </button>
          <button onClick={fetchData} className="btn-primary flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 text-xs" disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <><RefreshCcw size={16} /> Refresh</>}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
           <div className="w-10 h-10 border-2 border-[#dc143c]/10 border-t-[#dc143c] rounded-full animate-spin" />
           <p className="text-[10px] font-black text-[#a8908a] uppercase tracking-widest mt-4 animate-pulse">Aggregating platform data...</p>
        </div>
      ) : (
        <>
          {activeTab === 'overview' ? (
            <div className="space-y-10">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
                {[
                  { label: 'Total Stores', value: stores.length, icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                  { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'text-green-400', bg: 'bg-green-400/10' },
                  { label: 'Total Products', value: products.length, icon: Package, color: 'text-purple-400', bg: 'bg-purple-400/10' },
                  { label: 'Revenue', value: `₹${orders.reduce((acc, o) => acc + (o.amount || 0), 0).toLocaleString()}`, icon: CreditCard, color: 'text-[#dc143c]', bg: 'bg-[#dc143c]/10' },
                ].map((stat, i) => (
                  <div key={i} className="glass-card p-4 md:p-6 text-center lg:text-left">
                    <div className="flex items-center justify-center lg:justify-start mb-3 md:mb-4">
                      <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl ${stat.bg} flex items-center justify-center`}>
                        <stat.icon size={18} className={stat.color} />
                      </div>
                    </div>
                    <p className="text-[10px] font-black text-[#a8908a] uppercase tracking-widest truncate">{stat.label}</p>
                    <h3 className="text-lg md:text-2xl font-black text-white mt-1">{stat.value}</h3>
                  </div>
                ))}
              </div>

              {(errorType === 'index' || fetchErrors.length > 0) && (
                <div className="glass-card p-6 md:p-10 border-[#dc143c]/30 bg-[#dc143c]/5 animate-in slide-in-from-top-4 duration-500">
                   <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                      <div className="w-16 h-16 rounded-3xl bg-[#dc143c]/20 flex items-center justify-center shrink-0">
                         <Shield size={32} className="text-[#dc143c]" />
                      </div>
                      <div className="flex-1">
                         <h2 className="text-xl font-black text-white mb-2">
                           {errorType === 'index' ? 'Setup Required: Firebase Indexes' : 'Platform Synchronization Issues'}
                         </h2>
                         <p className="text-sm text-[#a8908a] font-medium leading-relaxed max-w-2xl">
                            {errorType === 'index' 
                              ? 'To show global stats, Firebase requires specific "Collection Group Indexes". Click the link in your Browser Console (F12) to fix this.'
                              : 'We encountered issues fetching some platform data. This is usually due to database permissions or missing configuration.'}
                         </p>
                         {fetchErrors.length > 0 && (
                          <div className="mt-4 p-4 rounded-xl bg-black/20 space-y-1">
                            {fetchErrors.map((err, i) => (
                              <p key={i} className="text-[10px] font-mono text-[#dc143c] opacity-80">▸ {err}</p>
                            ))}
                          </div>
                        )}
                      </div>
                      <button onClick={fetchData} className="btn-primary px-8 py-4 whitespace-nowrap">
                         Retry Now
                      </button>
                   </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                {/* Recent Stores */}
                <div className="glass-card p-0 overflow-hidden">
                  <div className="p-4 md:p-6 border-b border-white/5 flex items-center justify-between">
                    <h2 className="text-base md:text-lg font-bold text-white">Recent Stores</h2>
                    <span className="text-[10px] font-black text-[#dc143c] uppercase tracking-widest">{stores.length}</span>
                  </div>
                  <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto no-scrollbar">
                    {stores.length === 0 ? (
                      <div className="p-10 text-center text-[#a8908a] text-xs">No stores found</div>
                    ) : stores.map((store) => (
                      <div key={store.id} className="p-3 md:p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
                            {store.logo ? <img src={store.logo} className="w-full h-full rounded-lg object-cover" /> : <Users size={16} className="text-white/40" />}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-white text-xs md:text-sm truncate">{store.name || 'Unnamed'}</p>
                            <p className="text-[10px] text-[#a8908a] font-medium truncate">{store.email || 'No email'}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                           <p className="text-[10px] md:text-xs font-bold text-[#dc143c]">/{store.slug}</p>
                           <p className="text-[8px] md:text-[10px] text-[#a8908a] font-medium">{store.createdAt?.seconds ? new Date(store.createdAt.seconds * 1000).toLocaleDateString() : 'Recent'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="glass-card p-0 overflow-hidden">
                  <div className="p-4 md:p-6 border-b border-white/5 flex items-center justify-between">
                    <h2 className="text-base md:text-lg font-bold text-white">Recent Orders</h2>
                    <span className="text-[10px] font-black text-[#dc143c] uppercase tracking-widest">{orders.length}</span>
                  </div>
                  <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto no-scrollbar">
                     {orders.length === 0 ? (
                      <div className="p-10 text-center text-[#a8908a] text-xs">No orders found</div>
                    ) : orders.map((order) => (
                      <div key={order.id} className="p-3 md:p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-green-500/10 flex items-center justify-center border border-green-500/20 shrink-0">
                            <ShoppingBag size={16} className="text-green-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-white text-xs md:text-sm truncate">{order.productName || 'Order'}</p>
                            <p className="text-[10px] text-[#a8908a] font-medium truncate">To: {order.customerName}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                           <p className="text-[10px] md:text-xs font-bold text-white">₹{order.amount}</p>
                           <p className="text-[8px] md:text-[10px] text-green-400 font-black uppercase tracking-tighter">{order.paymentStatus}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl animate-in slide-in-from-right duration-500">
               <div className="glass-card p-6 md:p-10">
                  <div className="flex items-center gap-4 mb-8">
                     <div className="w-12 h-12 rounded-2xl bg-[#dc143c]/10 flex items-center justify-center">
                        <ImageIcon size={24} className="text-[#dc143c]" />
                     </div>
                     <div>
                        <h2 className="text-xl font-black text-white">Dashboard Preview</h2>
                        <p className="text-xs text-[#a8908a] font-medium mt-1">This image will be shown on the landing page</p>
                     </div>
                  </div>

                  <div className="space-y-8">
                     <div className="relative aspect-video rounded-3xl overflow-hidden bg-white/5 border border-white/10 group">
                        {platformSettings?.dashboardPreview ? (
                          <img src={platformSettings.dashboardPreview} className="w-full h-full object-cover" />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-[#a8908a]">
                             <ImageIcon size={48} className="mb-4 opacity-20" />
                             <p className="text-xs font-bold uppercase tracking-widest">No preview image</p>
                          </div>
                        )}
                        <label className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer">
                           <Camera size={32} className="text-white mb-2" />
                           <span className="text-xs font-black text-white uppercase tracking-widest">Change Photo</span>
                           <input type="file" className="hidden" accept="image/*" onChange={handleUploadPreview} disabled={uploading} />
                        </label>
                        {uploading && (
                          <div className="absolute inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center">
                             <Loader2 size={32} className="text-white animate-spin" />
                          </div>
                        )}
                     </div>

                     <div className="p-6 rounded-3xl bg-green-500/5 border border-green-500/10 flex items-start gap-4">
                        <CheckCircle2 size={20} className="text-green-500 shrink-0 mt-1" />
                        <div>
                           <p className="text-sm font-bold text-white mb-1">Live Preview Enabled</p>
                           <p className="text-xs text-[#a8908a] font-medium leading-relaxed">Your dashboard screenshot will appear in the "Platform Showcase" section of the landing page to attract new creators.</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          )}
        </>
      )}

      {/* Coupon Modal */}
      {showCouponModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-hidden">
          <div className="absolute inset-0 bg-[#0d0404]/90 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowCouponModal(false)} />
          <div className="relative w-full max-w-xl bg-[#0d0404] border border-[#dc143c]/10 rounded-2xl md:rounded-3xl p-6 md:p-8 animate-in zoom-in-95 duration-500 max-h-[90vh] overflow-y-auto no-scrollbar">
             <div className="flex items-center justify-between mb-6 md:mb-8">
                <h2 className="text-xl md:text-2xl font-black text-white">Coupons</h2>
                <button onClick={() => setShowCouponModal(false)} className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all">
                  <X size={16} />
                </button>
             </div>

             <div className="space-y-6">
                <div className="space-y-2 max-h-[150px] md:max-h-[200px] overflow-y-auto no-scrollbar mb-6">
                   {coupons.length === 0 ? (
                     <p className="text-center text-[#a8908a] text-xs py-4">No coupons active</p>
                   ) : coupons.map(coupon => (
                     <div key={coupon.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                        <div>
                           <p className="font-bold text-white text-sm">{coupon.code}</p>
                           <p className="text-[10px] text-[#a8908a] font-medium">{coupon.discountValue}{coupon.discountType === 'percentage' ? '%' : ' Fixed'} Off</p>
                        </div>
                        <button onClick={() => handleDeleteCoupon(coupon.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                           <Trash2 size={14} />
                        </button>
                     </div>
                   ))}
                </div>

                <div className="p-4 md:p-6 rounded-2xl bg-[#dc143c]/5 border border-[#dc143c]/20">
                   <h3 className="text-xs font-black text-white mb-4 uppercase tracking-widest">New Coupon</h3>
                   <div className="grid grid-cols-2 gap-3 md:gap-4">
                      <div className="col-span-2 sm:col-span-1">
                         <label className="block text-[8px] font-black text-[#dc143c] mb-1.5 uppercase tracking-widest">Code</label>
                         <input
                           type="text"
                           value={couponForm.code}
                           onChange={(e) => setCouponForm(prev => ({ ...prev, code: e.target.value }))}
                           placeholder="Ex. SAVE50"
                           className="input-field !bg-white/5 !py-3 !text-xs"
                         />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                         <label className="block text-[8px] font-black text-[#dc143c] mb-1.5 uppercase tracking-widest">Discount</label>
                         <input
                           type="number"
                           value={couponForm.discountValue}
                           onChange={(e) => setCouponForm(prev => ({ ...prev, discountValue: e.target.value }))}
                           placeholder="50"
                           className="input-field !bg-white/5 !py-3 !text-xs"
                         />
                      </div>
                      <div className="col-span-2">
                         <label className="block text-[8px] font-black text-[#dc143c] mb-1.5 uppercase tracking-widest">Type</label>
                         <div className="flex gap-2">
                            {['percentage', 'fixed'].map(t => (
                              <button
                                key={t}
                                onClick={() => setCouponForm(prev => ({ ...prev, discountType: t as any }))}
                                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black capitalize transition-all border ${couponForm.discountType === t ? 'bg-[#dc143c] border-[#dc143c] text-white' : 'bg-white/5 border-white/5 text-[#a8908a]'}`}
                              >
                                {t}
                              </button>
                            ))}
                         </div>
                      </div>
                   </div>
                   <button onClick={handleAddCoupon} className="btn-primary w-full mt-6 py-3.5 font-black text-xs uppercase tracking-widest" disabled={savingCoupon}>
                      {savingCoupon ? <Loader2 size={16} className="animate-spin" /> : 'Create Coupon'}
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
