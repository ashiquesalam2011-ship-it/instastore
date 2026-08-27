'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { 
  getAllStores, getPlatformRevenue, addCoupon, deleteCoupon, getCoupons, CouponData,
  getPartnerLogos, addPartnerLogo, deletePartnerLogo, PartnerLogoData
} from '@/lib/admin-operations';
import { 
  Users, CreditCard, Shield, 
  Trash2, X, Loader2, Tag, RefreshCcw, Camera, Image as ImageIcon,
  CheckCircle2, Settings2, Layout
} from 'lucide-react';
import { uploadFile } from '@/lib/store-operations';
import { getPlatformSettings, updatePlatformSettings } from '@/lib/admin-operations';
import toast from 'react-hot-toast';

const ADMIN_EMAILS = ['support@instant-store.in', 'ashiquesalam2011@gmail.com', 'ashiqueesalam2011@gmail.com', 'ashiqesalam2011@gmail.com'];
const ADMIN_PHONES = ['+917002386345', '7002386345'];

export default function AdminDashboard() {
  const { user, userData } = useAuth();
  const isAdmin = (user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase())) || 
                  (userData?.phone && ADMIN_PHONES.includes(userData.phone));
  
  const [stores, setStores] = useState<any[]>([]);
  const [platformRevenue, setPlatformRevenue] = useState(0);
  const [coupons, setCoupons] = useState<CouponData[]>([]);
  const [partnerLogos, setPartnerLogos] = useState<PartnerLogoData[]>([]);
  const [brandName, setBrandName] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [savingCoupon, setSavingCoupon] = useState(false);
  const [couponForm, setCouponForm] = useState({ code: '', discountValue: '', discountType: 'percentage' as 'percentage' | 'fixed' });
  const [platformSettings, setPlatformSettings] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'logos'>('overview');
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

    try {
      try {
        const storesData = await getAllStores();
        setStores(storesData);
      } catch (e: any) { 
        console.error("Stores Fetch Fail:", e); 
        setFetchErrors(prev => [...prev, `Stores: ${e.message || 'Unknown error'}`]);
      }

      try {
        const revenueData = await getPlatformRevenue();
        setPlatformRevenue(revenueData);
      } catch (e: any) { 
        console.error("Revenue Fetch Fail:", e); 
        setFetchErrors(prev => [...prev, `Revenue: ${e.message || 'Unknown error'}`]);
      }

      try {
        const couponsData = await getCoupons();
        setCoupons(couponsData);
      } catch (e: any) { 
        console.error("Coupons Fetch Fail:", e); 
        setFetchErrors(prev => [...prev, `Coupons: ${e.message || 'Unknown error'}`]);
      }

      try {
        const rawSettings: any = await getPlatformSettings();
        setPlatformSettings(rawSettings);
      } catch (e: any) { 
        console.error("Settings Fetch Fail:", e); 
        setFetchErrors(prev => [...prev, `Settings: ${e.message || 'Unknown error'}`]);
      }

      try {
        const logosData = await getPartnerLogos();
        setPartnerLogos(logosData);
      } catch (e: any) {
        console.error("Logos Fetch Fail:", e);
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

  const handleAddLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!brandName.trim()) {
      toast.error('Please enter brand name first');
      return;
    }
    setUploadingLogo(true);
    try {
      const url = await uploadFile(`partner_logos/${Date.now()}-${file.name}`, file);
      const newLogo = await addPartnerLogo(url, brandName.trim());
      setPartnerLogos(prev => [...prev, newLogo]);
      setBrandName('');
      toast.success('Logo added successfully!');
    } catch (err: any) {
      console.error("Add Logo Failed:", err);
      toast.error(`Failed to add logo: ${err.message || err}`);
    }
    setUploadingLogo(false);
  };

  const handleDeleteLogo = async (id: string) => {
    if (!confirm('Delete this logo?')) return;
    try {
      await deletePartnerLogo(id);
      setPartnerLogos(prev => prev.filter(l => l.id !== id));
      toast.success('Logo deleted');
    } catch (err: any) {
      console.error("Delete Logo Failed:", err);
      toast.error(`Failed to delete logo: ${err.message || err}`);
    }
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
    } catch (err: any) {
      console.error("Upload Preview Failed:", err);
      toast.error(`Failed to upload image: ${err.message || err}`);
    }
    setUploading(false);
  };

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 bg-white border border-[var(--border-color)] rounded-lg max-w-md mx-auto mt-20 shadow-sm animate-in fade-in duration-300">
        <div className="w-16 h-16 rounded-lg bg-[var(--accent-red-light)] flex items-center justify-center mb-6 border border-red-200">
          <Shield size={32} className="text-red-600" />
        </div>
        <h1 className="text-2xl font-extrabold text-[var(--fg-primary)] mb-2 uppercase tracking-tight">Access Denied</h1>
        <p className="text-[var(--fg-secondary)] max-w-sm font-bold text-sm">Only the main administrator can access this panel.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--fg-primary)] tracking-tight uppercase">Admin Dashboard</h1>
          <div className="flex items-center gap-2 mt-1">
             <p className="text-xs md:text-sm font-bold text-[var(--fg-secondary)]">Platform management overview</p>
             <span className="text-[10px] px-2.5 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--fg-muted)] font-mono-ui font-bold">
                {user?.email}
             </span>
          </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto flex-wrap">
          <button 
            onClick={() => setActiveTab('overview')} 
            className={`btn-secondary flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 text-xs cursor-pointer min-h-[44px] ${activeTab === 'overview' ? 'bg-[var(--accent-indigo-light)] border-[var(--accent-indigo)]/50 text-[var(--accent-indigo)] font-bold' : ''}`}
          >
            <Layout size={16} /> Overview
          </button>
          <button 
            onClick={() => setActiveTab('settings')} 
            className={`btn-secondary flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 text-xs cursor-pointer min-h-[44px] ${activeTab === 'settings' ? 'bg-[var(--accent-indigo-light)] border-[var(--accent-indigo)]/50 text-[var(--accent-indigo)] font-bold' : ''}`}
          >
            <Settings2 size={16} /> Settings
          </button>
          <button 
            onClick={() => setActiveTab('logos')} 
            className={`btn-secondary flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 text-xs cursor-pointer min-h-[44px] ${activeTab === 'logos' ? 'bg-[var(--accent-indigo-light)] border-[var(--accent-indigo)]/50 text-[var(--accent-indigo)] font-bold' : ''}`}
          >
            <ImageIcon size={16} /> Logos
          </button>
          <button onClick={() => setShowCouponModal(true)} className="btn-secondary flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 text-xs cursor-pointer min-h-[44px]">
            <Tag size={16} /> Coupons
          </button>
          <button onClick={fetchData} className="btn-primary flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 text-xs cursor-pointer min-h-[44px]" disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <><RefreshCcw size={16} /> Refresh</>}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
           <div className="w-10 h-10 border-2 border-[var(--border-color)] border-t-[var(--accent-indigo)] rounded-full animate-spin" />
           <p className="text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-widest mt-4 animate-pulse">Aggregating platform data...</p>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-10">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6">
                {[
                  { label: 'Total Stores', value: stores.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50 border border-blue-100' },
                  { label: 'Platform Revenue', value: `₹${platformRevenue.toLocaleString()}`, icon: CreditCard, color: 'text-[var(--accent-indigo)]', bg: 'bg-[var(--accent-indigo-light)] border border-[var(--accent-indigo)]/20' },
                ].map((stat, i) => (
                  <div key={i} className="card p-4 md:p-6 text-center lg:text-left bg-white border-[var(--border-color)]">
                    <div className="flex items-center justify-center lg:justify-start mb-3 md:mb-4">
                      <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg ${stat.bg} flex items-center justify-center`}>
                        <stat.icon size={18} className={stat.color} />
                      </div>
                    </div>
                    <p className="text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-widest truncate">{stat.label}</p>
                    <h3 className="text-lg md:text-2xl font-black text-[var(--fg-primary)] mt-1 font-mono-ui">{stat.value}</h3>
                  </div>
                ))}
              </div>

              {(errorType === 'index' || fetchErrors.length > 0) && (
                <div className="card p-6 md:p-10 border-[var(--accent-indigo)] bg-[var(--accent-indigo-light)] animate-in slide-in-from-top-4 duration-500">
                   <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                      <div className="w-16 h-16 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center shrink-0">
                         <Shield size={32} className="text-[var(--accent-indigo)]" />
                      </div>
                      <div className="flex-1">
                         <h2 className="text-xl font-bold text-[var(--fg-primary)] mb-2">
                           {errorType === 'index' ? 'Setup Required: Firebase Indexes' : 'Platform Synchronization Issues'}
                         </h2>
                         <p className="text-xs text-[var(--fg-secondary)] font-bold leading-relaxed max-w-2xl">
                            {errorType === 'index' 
                              ? 'To show global stats, Firebase requires specific "Collection Group Indexes". Click the link in your Browser Console (F12) to fix this.'
                              : 'We encountered issues fetching some platform data. This is usually due to database permissions or missing configuration.'}
                         </p>
                         {fetchErrors.length > 0 && (
                          <div className="mt-4 p-4 rounded-lg bg-white/80 border border-[var(--border-color)] space-y-1">
                            {fetchErrors.map((err, i) => (
                              <p key={i} className="text-[10px] font-mono-ui text-red-600 opacity-80">▸ {err}</p>
                            ))}
                          </div>
                        )}
                      </div>
                      <button onClick={fetchData} className="btn-primary px-8 py-4 whitespace-nowrap cursor-pointer min-h-[44px]">
                         Retry Now
                      </button>
                   </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 md:gap-8">
                {/* Recent Stores */}
                <div className="card !p-0 overflow-hidden bg-white border-[var(--border-color)]">
                  <div className="p-4 md:p-6 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-surface)]">
                    <h2 className="text-base md:text-lg font-bold text-[var(--fg-primary)]">Recent Stores</h2>
                    <span className="text-[10px] font-extrabold text-[var(--accent-indigo)] bg-[var(--accent-indigo-light)] border border-[var(--accent-indigo)]/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">{stores.length}</span>
                  </div>
                  <div className="divide-y divide-[var(--border-color)] max-h-[400px] overflow-y-auto no-scrollbar">
                    {stores.length === 0 ? (
                       <div className="p-10 text-center text-[var(--fg-muted)] text-xs font-bold">No stores found</div>
                    ) : stores.map((store) => (
                      <div key={store.id} className="p-3 md:p-4 flex items-center justify-between hover:bg-[var(--bg-surface)] transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center border border-[var(--border-color)] shrink-0">
                            {store.logo ? <img src={store.logo} className="w-full h-full rounded-lg object-cover" /> : <Users size={16} className="text-[var(--fg-muted)]" />}
                          </div>
                          <div className="min-w-0">
                            <p className="font-extrabold text-[var(--fg-primary)] text-xs md:text-sm truncate uppercase tracking-tight">{store.name || 'Unnamed'}</p>
                            <p className="text-[10px] text-[var(--fg-muted)] font-bold truncate">{store.email || 'No email'}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                           <p className="text-[10px] md:text-xs font-extrabold text-[var(--accent-indigo)] font-mono-ui">/{store.slug}</p>
                           <p className="text-[8px] md:text-[10px] text-[var(--fg-muted)] font-bold">{store.createdAt?.seconds ? new Date(store.createdAt.seconds * 1000).toLocaleDateString() : 'Recent'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl animate-in slide-in-from-right duration-500">
               <div className="card p-6 md:p-10 bg-white border-[var(--border-color)]">
                  <div className="flex items-center gap-4 mb-8">
                     <div className="w-12 h-12 rounded-lg bg-[var(--accent-indigo-light)] border border-[var(--accent-indigo)]/20 flex items-center justify-center">
                        <ImageIcon size={24} className="text-[var(--accent-indigo)]" />
                     </div>
                     <div>
                        <h2 className="text-xl font-bold text-[var(--fg-primary)]">Dashboard Preview</h2>
                        <p className="text-xs text-[var(--fg-secondary)] font-bold mt-1">This image will be shown on the landing page</p>
                     </div>
                  </div>

                  <div className="space-y-8">
                     <div className="relative aspect-video rounded-lg overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-color)] group min-h-[100px]">
                        {platformSettings?.dashboardPreview ? (
                          <img src={platformSettings.dashboardPreview} className="w-full h-full object-cover" />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-[var(--fg-muted)] bg-[var(--bg-surface)]">
                             <ImageIcon size={48} className="mb-4 opacity-20" />
                             <p className="text-xs font-bold uppercase tracking-widest">No preview image</p>
                          </div>
                        )}
                        <label className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer min-h-[44px]">
                           <Camera size={32} className="text-white mb-2" />
                           <span className="text-xs font-black text-white uppercase tracking-widest">Change Photo</span>
                           <input type="file" className="hidden" accept="image/*" onChange={handleUploadPreview} disabled={uploading} />
                        </label>
                        {uploading && (
                          <div className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-md flex items-center justify-center">
                             <Loader2 size={32} className="text-white animate-spin" />
                          </div>
                        )}
                     </div>

                     <div className="p-6 rounded-lg bg-[var(--accent-emerald-light)] border border-[var(--accent-emerald)]/20 flex items-start gap-4">
                        <CheckCircle2 size={20} className="text-[var(--accent-emerald)] shrink-0 mt-1" />
                        <div>
                           <p className="text-sm font-bold text-[var(--fg-primary)] mb-1">Live Preview Enabled</p>
                           <p className="text-xs text-[var(--fg-secondary)] font-bold leading-relaxed">Your dashboard screenshot will appear in the "Platform Showcase" section of the landing page to attract new creators.</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {activeTab === 'logos' && (
            <div className="max-w-4xl animate-in slide-in-from-right duration-500 space-y-8">
               <div className="card p-6 md:p-8 bg-white border-[var(--border-color)]">
                  <div className="flex items-center gap-4 mb-6">
                     <div className="w-12 h-12 rounded-lg bg-[var(--accent-indigo-light)] border border-[var(--accent-indigo)]/20 flex items-center justify-center">
                        <ImageIcon size={24} className="text-[var(--accent-indigo)]" />
                     </div>
                     <div>
                        <h2 className="text-xl font-bold text-[var(--fg-primary)] uppercase tracking-tight">Partner Brand Logos</h2>
                        <p className="text-xs text-[var(--fg-secondary)] font-bold mt-1">Upload brand logos to display in the homepage marquee showcase</p>
                     </div>
                  </div>

                  <div className="p-4 md:p-6 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]">
                     <h3 className="text-xs font-black text-[var(--fg-primary)] mb-4 uppercase tracking-widest">Add Brand Logo</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                       <div>
                         <label className="block text-[8px] font-black text-[var(--accent-indigo)] mb-1.5 uppercase tracking-widest">Brand Name</label>
                         <input
                           type="text"
                           value={brandName}
                           onChange={(e) => setBrandName(e.target.value)}
                           placeholder="Enter brand name"
                           className="input-field !py-3 !text-xs font-bold w-full"
                         />
                       </div>
                       <div>
                         <label className="btn-primary w-full py-3.5 font-black text-xs uppercase tracking-widest cursor-pointer flex items-center justify-center gap-2 min-h-[44px]">
                           {uploadingLogo ? <Loader2 size={16} className="animate-spin" /> : <><Camera size={16} /> Choose & Upload Logo</>}
                           <input type="file" className="hidden" accept="image/*" onChange={handleAddLogo} disabled={uploadingLogo} />
                         </label>
                       </div>
                     </div>
                  </div>

                  <div className="mt-8 space-y-4">
                     <h3 className="text-xs font-black text-[var(--fg-primary)] uppercase tracking-widest">Active Brand Showcase ({partnerLogos.length})</h3>
                     <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {partnerLogos.length === 0 ? (
                           <div className="col-span-full py-10 text-center text-[var(--fg-muted)] text-xs font-bold bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-lg">
                              No logos uploaded yet. Add some brand logos above!
                           </div>
                        ) : partnerLogos.map(logo => (
                           <div key={logo.id} className="p-4 bg-white border border-[var(--border-color)] rounded-lg flex flex-col items-center justify-center relative group hover:shadow-md transition-all duration-300">
                              <button 
                                 onClick={() => handleDeleteLogo(logo.id)}
                                 className="absolute top-2 right-2 p-1.5 bg-[var(--accent-red-light)] text-red-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer animate-in fade-in min-h-[44px] min-w-[44px] flex items-center justify-center"
                              >
                                 <Trash2 size={12} />
                              </button>
                              <div className="w-16 h-16 rounded-lg overflow-hidden flex items-center justify-center border border-[var(--border-color)] bg-[var(--bg-surface)] mb-3 shrink-0">
                                 <img src={logo.logoUrl} alt={logo.name} className="w-full h-full object-contain" />
                              </div>
                              <span className="text-[10px] font-black text-[var(--fg-primary)] uppercase tracking-tight text-center line-clamp-1">{logo.name}</span>
                           </div>
                        ))}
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
          <div className="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowCouponModal(false)} />
          <div className="relative w-full max-w-xl bg-white border border-[var(--border-color)] rounded-lg p-6 md:p-8 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto no-scrollbar shadow-lg">
             <div className="flex items-center justify-between mb-6 md:mb-8">
                <h2 className="text-xl md:text-2xl font-black text-[var(--fg-primary)]">Coupons</h2>
                <button onClick={() => setShowCouponModal(false)} className="w-11 h-11 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center hover:bg-[var(--border-color)] transition-all text-[var(--fg-muted)] cursor-pointer">
                  <X size={16} />
                </button>
             </div>

             <div className="space-y-6">
                <div className="space-y-2 max-h-[150px] md:max-h-[200px] overflow-y-auto no-scrollbar mb-6">
                   {coupons.length === 0 ? (
                     <p className="text-center text-[var(--fg-muted)] text-xs py-4 font-bold">No coupons active</p>
                   ) : coupons.map(coupon => (
                     <div key={coupon.id} className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] min-h-[44px]">
                        <div>
                           <p className="font-bold text-[var(--fg-primary)] text-sm">{coupon.code}</p>
                           <p className="text-[10px] text-[var(--fg-secondary)] font-bold">{coupon.discountValue}{coupon.discountType === 'percentage' ? '%' : ' Fixed'} Off</p>
                        </div>
                        <button onClick={() => handleDeleteCoupon(coupon.id)} className="p-2 text-red-600 hover:bg-[var(--accent-red-light)] rounded-lg transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center">
                           <Trash2 size={14} />
                        </button>
                     </div>
                   ))}
                </div>

                <div className="p-4 md:p-6 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]">
                   <h3 className="text-xs font-black text-[var(--fg-primary)] mb-4 uppercase tracking-widest">New Coupon</h3>
                   <div className="grid grid-cols-2 gap-3 md:gap-4">
                      <div className="col-span-2 sm:col-span-1">
                          <label className="block text-[8px] font-black text-[var(--accent-indigo)] mb-1.5 uppercase tracking-widest">Code</label>
                          <input
                            type="text"
                            value={couponForm.code}
                            onChange={(e) => setCouponForm(prev => ({ ...prev, code: e.target.value }))}
                            placeholder="Ex. SAVE50"
                            className="input-field !py-3 !text-xs font-bold"
                          />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                          <label className="block text-[8px] font-black text-[var(--accent-indigo)] mb-1.5 uppercase tracking-widest">Discount</label>
                          <input
                            type="number"
                            value={couponForm.discountValue}
                            onChange={(e) => setCouponForm(prev => ({ ...prev, discountValue: e.target.value }))}
                            placeholder="50"
                            className="input-field !py-3 !text-xs font-bold"
                          />
                      </div>
                      <div className="col-span-2">
                          <label className="block text-[8px] font-black text-[var(--accent-indigo)] mb-1.5 uppercase tracking-widest">Type</label>
                          <div className="flex gap-2">
                             {['percentage', 'fixed'].map(t => (
                               <button
                                 key={t}
                                 onClick={() => setCouponForm(prev => ({ ...prev, discountType: t as any }))}
                                 className={`flex-1 py-2.5 rounded-lg text-[10px] font-black capitalize transition-all border cursor-pointer min-h-[44px] ${couponForm.discountType === t ? 'bg-[var(--accent-indigo)] border-[var(--accent-indigo)] text-white shadow-sm' : 'bg-white border-[var(--border-color)] text-[var(--fg-secondary)] hover:bg-[var(--bg-surface)]'}`}
                               >
                                 {t}
                               </button>
                             ))}
                          </div>
                      </div>
                   </div>
                   <button onClick={handleAddCoupon} className="btn-primary w-full mt-6 py-3.5 font-black text-xs uppercase tracking-widest cursor-pointer min-h-[44px] flex items-center justify-center gap-2" disabled={savingCoupon}>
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
