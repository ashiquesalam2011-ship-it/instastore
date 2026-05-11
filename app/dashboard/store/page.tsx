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
      toast.success(`${type === 'logo' ? 'Signature' : 'Backdrop'} manifested`);
    } catch {
      toast.error('Manifestation failed');
    }
  };

  const handleSave = async () => {
    if (!storeData.name || !storeData.slug) {
      toast.error('Store identity and coordinates are required');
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
      toast.success('Commercial parameters secured');
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error.message || 'Securing failed');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <div className="w-12 h-12 border-2 border-[#dc143c]/10 border-t-[#dc143c] rounded-full animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#dc143c] animate-pulse">Establishing Connection</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-12">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#dc143c]">Empire Coordinates</p>
          <h1 className="text-4xl font-black text-white tracking-tight">Store Identity</h1>
          <p className="text-xs font-bold text-[#a8908a] mt-2">Establish the fundamental parameters of your digital presence.</p>
        </div>
        <button onClick={handleSave} className="btn-primary flex items-center gap-2 group w-full sm:w-auto" disabled={saving}>
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          <span className="font-black uppercase tracking-widest text-xs">Secure Identity</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Store Details */}
        <div className="glass-card p-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-[#dc143c]/10 flex items-center justify-center border border-[#dc143c]/20">
              <Globe size={22} className="text-[#dc143c]" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Foundation</h2>
              <p className="text-[10px] font-bold text-[#a8908a] uppercase tracking-widest">General Identity</p>
            </div>
          </div>
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Store Nomenclature</label>
              <input
                type="text"
                value={storeData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Ex. The Sterling Collection"
                className="input-field !bg-white/[0.02] border-white/5 font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Digital Coordinates (Slug)</label>
              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  value={storeData.slug}
                  onChange={(e) => handleChange('slug', e.target.value)}
                  placeholder="sterling-collection"
                  className="input-field !bg-white/[0.02] border-white/5 font-bold"
                />
                <p className="text-[10px] font-bold text-[#a8908a] opacity-60">Your store will live at: <span className="text-white">instant-store.in/customerstore/{storeData.slug}</span></p>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Brand Tagline</label>
              <input
                type="text"
                value={storeData.tagline}
                onChange={(e) => handleChange('tagline', e.target.value)}
                placeholder="Ex. Curated Excellence for the Modern Era"
                className="input-field !bg-white/[0.02] border-white/5 font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Brand Narrative</label>
              <textarea
                value={storeData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Express the ethos of your brand..."
                className="input-field !bg-white/[0.02] border-white/5 font-bold min-h-[120px] resize-none"
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* Branding */}
        <div className="glass-card p-8">
           <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-[#daa520]/10 flex items-center justify-center border border-[#daa520]/20">
              <ImageIcon size={22} className="text-[#daa520]" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Visual Assets</h2>
              <p className="text-[10px] font-bold text-[#a8908a] uppercase tracking-widest">Brand Markings</p>
            </div>
          </div>
          <div className="space-y-8">
            {/* Logo Upload */}
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-4 uppercase tracking-[0.2em]">Signature Mark (Logo)</label>
              <div
                onClick={() => logoRef.current?.click()}
                className="group relative aspect-square max-w-[200px] mx-auto rounded-[2.5rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-[#dc143c]/50 hover:bg-[#dc143c]/5 transition-all overflow-hidden"
              >
                {storeData.logo ? (
                  <div className="relative w-full h-full">
                    <img src={storeData.logo} alt="Signature" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all backdrop-blur-sm">
                       <p className="text-[10px] font-black text-white uppercase tracking-widest">Refine Mark</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload size={32} className="text-white/20 group-hover:text-[#dc143c] transition-colors mb-3" />
                    <p className="text-[10px] font-black text-white/20 uppercase tracking-widest group-hover:text-[#dc143c]">Upload Signature</p>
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
              <label className="block text-[10px] font-black text-[#dc143c] mb-4 uppercase tracking-[0.2em]">Atmospheric Backdrop (Banner)</label>
              <div
                onClick={() => bannerRef.current?.click()}
                className="group relative aspect-[21/9] rounded-[2rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-[#dc143c]/50 hover:bg-[#dc143c]/5 transition-all overflow-hidden"
              >
                {storeData.banner ? (
                  <div className="relative w-full h-full">
                    <img src={storeData.banner} alt="Backdrop" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all backdrop-blur-sm">
                       <p className="text-[10px] font-black text-white uppercase tracking-widest">Update Backdrop</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <ImageIcon size={32} className="text-white/20 group-hover:text-[#dc143c] transition-colors mb-3" />
                    <p className="text-[10px] font-black text-white/20 uppercase tracking-widest group-hover:text-[#dc143c]">Upload Backdrop</p>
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
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
              <MessageSquare size={22} className="text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Concierge Details</h2>
              <p className="text-[10px] font-bold text-[#a8908a] uppercase tracking-widest">Communication Lines</p>
            </div>
          </div>
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">WhatsApp Direct Line</label>
              <input
                type="tel"
                value={storeData.whatsapp}
                onChange={(e) => handleChange('whatsapp', e.target.value)}
                placeholder="+91 98765 43210"
                className="input-field !bg-white/[0.02] border-white/5 font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Official Correspondence Email</label>
              <input
                type="email"
                value={storeData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="curator@brand.com"
                className="input-field !bg-white/[0.02] border-white/5 font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Physical Domain (Address)</label>
              <textarea
                value={storeData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="Your primary commercial location..."
                className="input-field !bg-white/[0.02] border-white/5 font-bold min-h-[100px] resize-none"
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="glass-card p-8 relative overflow-hidden">
          {userData?.plan !== 'pro' && (
            <div className="absolute inset-0 bg-[#0d0404]/90 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-8 text-center">
               <div className="w-16 h-16 rounded-3xl bg-[#dc143c]/10 flex items-center justify-center border border-[#dc143c]/20 mb-6 animate-bounce">
                  <Crown size={32} className="text-[#dc143c]" />
               </div>
               <h3 className="text-2xl font-black text-white mb-3">Elite Privilege Required</h3>
               <p className="text-sm font-bold text-[#a8908a] mb-10 max-w-xs leading-relaxed">Upgrade to the APEX plan to activate seamless online payments and commercial intelligence.</p>
               <Link href="/dashboard/billing" className="btn-primary px-10 py-4 font-black uppercase tracking-widest text-xs">Ascend to APEX</Link>
            </div>
          )}
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center border border-green-500/20">
              <CreditCard size={22} className="text-green-500" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Commercial Settlements</h2>
              <p className="text-[10px] font-bold text-[#a8908a] uppercase tracking-widest">Payment Infrastructure</p>
            </div>
          </div>
          <div className="space-y-8">
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Universal UPI Coordinates</label>
              <input
                type="text"
                value={storeData.upiId}
                onChange={(e) => handleChange('upiId', e.target.value)}
                placeholder="youridentity@upi"
                className="input-field !bg-white/[0.02] border-white/5 font-bold"
              />
            </div>
            {storeData.upiId && (
              <div className="p-8 rounded-[2rem] bg-white flex flex-col items-center justify-center shadow-3xl">
                <p className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-6">Payment Artifact Preview</p>
                <div className="w-48 h-48 rounded-2xl overflow-hidden border border-black/5">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=${storeData.upiId}&pn=${encodeURIComponent(storeData.name || 'Store')}`}
                    alt="UPI QR Code"
                    className="w-full h-full"
                  />
                </div>
                <p className="text-xs font-black text-black mt-6 uppercase tracking-widest">{storeData.upiId}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
