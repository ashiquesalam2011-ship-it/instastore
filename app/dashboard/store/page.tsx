'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState, useRef } from 'react';
import { createStore, getStore, updateStore, uploadFile, StoreData } from '@/lib/store-operations';
import { Store, Upload, Save, Loader2, Image as ImageIcon, Phone, Mail, MapPin, CreditCard, Crown, Globe, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function MyStorePage() {
  const { user, userData } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hostDomain, setHostDomain] = useState('instant-store.in');
  const [storeData, setStoreData] = useState<Partial<StoreData>>({
    name: '',
    slug: '',
    tagline: '',
    description: '',
    logo: '',
    banner: '',
    whatsapp: '',
    email: '',
    address: '',
    upiId: '',
  });

  const logoRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchStore = async () => {
      if (userData?.storeId) {
        const store = await getStore(userData.storeId);
        if (store) setStoreData(store);
      }
      setLoading(false);
    };
    fetchStore();
    if (typeof window !== 'undefined') {
      const host = window.location.host;
      if (host.includes('localhost')) {
        setHostDomain('localhost:3000');
      } else {
        setHostDomain('instant-store.in');
      }
    }
  }, [userData]);

  const generateSlug = (name: string) => {
    let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const reserved = ['dashboard', 'login', 'signup', 'api', 'admin', 'store', 'settings', 'billing', 'orders', 'products', 'design'];
    if (reserved.includes(slug)) {
      slug = `${slug}-store`;
    }
    return slug;
  };

  const handleChange = (field: string, value: string) => {
    setStoreData(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'name' && !userData?.storeId) {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
  };

  const handleFileUpload = async (type: 'logo' | 'banner', file: File) => {
    try {
      const url = await uploadFile(`stores/${user?.uid}/${type}-${Date.now()}`, file);
      setStoreData(prev => ({ ...prev, [type]: url }));
      toast.success(`${type === 'logo' ? 'Logo' : 'Banner'} uploaded!`);
    } catch {
      toast.error('Upload failed');
    }
  };

  const handleSave = async () => {
    if (!storeData.name || !storeData.slug) {
      toast.error('Store name and URL are required');
      return;
    }
    setSaving(true);
    try {
      if (userData?.storeId) {
        await updateStore(userData.storeId, storeData);
      } else if (user) {
        await createStore(user.uid, storeData);
        window.location.reload();
      }
      toast.success('Store details saved!');
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error.message || 'Failed to save');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-10 h-10 border-2 border-[#dc143c]/10 border-t-[#dc143c] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">My Store</h1>
          <p className="text-sm font-medium text-[#a8908a] mt-1">Manage your store details and contact info</p>
        </div>
        <button onClick={handleSave} className="btn-primary flex items-center gap-2 w-full sm:w-auto" disabled={saving}>
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          <span className="font-bold">Save Changes</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Store Details */}
        <div className="glass-card p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#dc143c]/10 flex items-center justify-center border border-[#dc143c]/20">
              <Store size={18} className="text-[#dc143c]" />
            </div>
            <h2 className="text-lg font-bold text-white">Basic Info</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Store Name</label>
              <input
                type="text"
                value={storeData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Ex. My Awesome Store"
                className="input-field !bg-white/[0.02] border-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Store URL (Slug)</label>
              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  value={storeData.slug}
                  onChange={(e) => handleChange('slug', e.target.value)}
                  placeholder="my-awesome-store"
                  className="input-field !bg-white/[0.02] border-white/5"
                />
                 <p className="text-[10px] font-medium text-[#a8908a]">Your store link: <span className="text-white">{storeData.slug ? `${storeData.slug}.${hostDomain}` : `your-store-name.${hostDomain}`}</span></p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Tagline</label>
              <input
                type="text"
                value={storeData.tagline}
                onChange={(e) => handleChange('tagline', e.target.value)}
                placeholder="A short catchphrase for your store"
                className="input-field !bg-white/[0.02] border-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Description</label>
              <textarea
                value={storeData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Tell customers about your brand..."
                className="input-field !bg-white/[0.02] border-white/5 min-h-[100px] resize-none"
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* Branding */}
        <div className="glass-card p-8">
           <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#daa520]/10 flex items-center justify-center border border-[#daa520]/20">
              <ImageIcon size={18} className="text-[#daa520]" />
            </div>
            <h2 className="text-lg font-bold text-white">Images</h2>
          </div>
          <div className="space-y-6">
            {/* Logo Upload */}
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-3 uppercase tracking-widest">Store Logo</label>
              <div
                onClick={() => logoRef.current?.click()}
                className="group relative aspect-square max-w-[150px] mx-auto rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-[#dc143c]/50 transition-all overflow-hidden"
              >
                {storeData.logo ? (
                  <div className="relative w-full h-full">
                    <img src={storeData.logo} alt="Logo" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                       <p className="text-[10px] font-bold text-white uppercase tracking-widest">Change</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload size={24} className="text-[#a8908a] mb-2" />
                    <p className="text-[10px] font-bold text-[#a8908a] uppercase tracking-widest">Upload Logo</p>
                  </>
                )}
              </div>
              <input
                ref={logoRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload('logo', e.target.files[0])}
              />
            </div>
            {/* Banner Upload */}
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-3 uppercase tracking-widest">Banner Image</label>
              <div
                onClick={() => bannerRef.current?.click()}
                className="group relative aspect-[21/9] rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-[#dc143c]/50 transition-all overflow-hidden"
              >
                {storeData.banner ? (
                  <div className="relative w-full h-full">
                    <img src={storeData.banner} alt="Banner" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                       <p className="text-[10px] font-bold text-white uppercase tracking-widest">Change</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <ImageIcon size={24} className="text-[#a8908a] mb-2" />
                    <p className="text-[10px] font-bold text-[#a8908a] uppercase tracking-widest">Upload Banner</p>
                  </>
                )}
              </div>
              <input
                ref={bannerRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload('banner', e.target.files[0])}
              />
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="glass-card p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
              <Phone size={18} className="text-indigo-400" />
            </div>
            <h2 className="text-lg font-bold text-white">Contact Info</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">WhatsApp Number</label>
              <input
                type="tel"
                value={storeData.whatsapp}
                onChange={(e) => handleChange('whatsapp', e.target.value)}
                placeholder="+91 00000 00000"
                className="input-field !bg-white/[0.02] border-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Email Address</label>
              <input
                type="email"
                value={storeData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="store@example.com"
                className="input-field !bg-white/[0.02] border-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Store Address</label>
              <textarea
                value={storeData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="Your store address..."
                className="input-field !bg-white/[0.02] border-white/5 min-h-[100px] resize-none"
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="glass-card p-8 relative overflow-hidden">
          {userData?.plan !== 'pro' && (
            <div className="absolute inset-0 bg-[#0d0404]/90 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-8 text-center">
               <div className="w-12 h-12 rounded-2xl bg-[#dc143c]/10 flex items-center justify-center border border-[#dc143c]/20 mb-4">
                  <Crown size={24} className="text-[#dc143c]" />
               </div>
               <h3 className="text-xl font-bold text-white mb-2">Pro Feature</h3>
               <p className="text-xs font-medium text-[#a8908a] mb-8 max-w-xs">Upgrade to Pro to enable online UPI payments and order tracking.</p>
               <Link href="/dashboard/billing" className="btn-primary px-8 py-3 text-xs">Upgrade to Pro</Link>
            </div>
          )}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/20">
              <CreditCard size={18} className="text-green-500" />
            </div>
            <h2 className="text-lg font-bold text-white">Payment Details</h2>
          </div>
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Your UPI ID</label>
              <input
                type="text"
                value={storeData.upiId}
                onChange={(e) => handleChange('upiId', e.target.value)}
                placeholder="yourname@upi"
                className="input-field !bg-white/[0.02] border-white/5"
              />
            </div>
            {storeData.upiId && (
              <div className="p-6 rounded-2xl bg-white flex flex-col items-center justify-center shadow-lg">
                <p className="text-[10px] font-bold uppercase tracking-widest text-black/40 mb-4">UPI QR Preview</p>
                <div className="w-40 h-40 rounded-xl overflow-hidden border border-black/5">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${storeData.upiId}&pn=${encodeURIComponent(storeData.name || 'Store')}`}
                    alt="UPI QR Code"
                    className="w-full h-full"
                  />
                </div>
                <p className="text-xs font-bold text-black mt-4">{storeData.upiId}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
