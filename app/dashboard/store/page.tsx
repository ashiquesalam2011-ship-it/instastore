'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState, useRef } from 'react';
import { createStore, getStore, updateStore, uploadFile, StoreData } from '@/lib/store-operations';
import { Store, Upload, Save, Loader2, Image as ImageIcon, Phone, Mail, MapPin, CreditCard, Crown } from 'lucide-react';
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
      toast.success(`${type === 'logo' ? 'Logo' : 'Banner'} uploaded!`);
    } catch {
      toast.error('Upload failed');
    }
  };

  const handleSave = async () => {
    if (!storeData.name || !storeData.slug) {
      toast.error('Store name and slug are required');
      return;
    }
    setSaving(true);
    try {
      if (userData?.storeId) {
        await updateStore(userData.storeId, storeData);
      } else if (user) {
        await createStore(user.uid, storeData);
        // Reload to update userData
        window.location.reload();
      }
      toast.success('Store saved successfully!');
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error.message || 'Failed to save');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">My Store</h1>
          <p className="text-slate-400 text-sm mt-1">Set up your store details and branding</p>
        </div>
        <button onClick={handleSave} className="btn-primary" disabled={saving}>
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Store Details */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <Store size={18} className="text-indigo-400" />
            </div>
            <h2 className="text-lg font-semibold">Store Details</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Store Name</label>
              <input
                type="text"
                value={storeData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="My Awesome Store"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Store Slug (URL)</label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500 shrink-0">instant-store.in/customerstore/</span>
                <input
                  type="text"
                  value={storeData.slug}
                  onChange={(e) => handleChange('slug', e.target.value)}
                  placeholder="my-awesome-store"
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Tagline</label>
              <input
                type="text"
                value={storeData.tagline}
                onChange={(e) => handleChange('tagline', e.target.value)}
                placeholder="Your store in one line"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
              <textarea
                value={storeData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Tell customers about your store..."
                className="input-field min-h-[100px] resize-none"
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* Branding */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center">
              <ImageIcon size={18} className="text-pink-400" />
            </div>
            <h2 className="text-lg font-semibold">Branding</h2>
          </div>
          <div className="space-y-6">
            {/* Logo Upload */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Store Logo</label>
              <div
                onClick={() => logoRef.current?.click()}
                className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-500/30 transition-colors"
              >
                {storeData.logo ? (
                  <img src={storeData.logo} alt="Logo" className="w-20 h-20 rounded-xl mx-auto object-cover" />
                ) : (
                  <>
                    <Upload size={24} className="mx-auto text-slate-500 mb-2" />
                    <p className="text-sm text-slate-400">Click to upload logo</p>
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
              <label className="block text-sm font-medium text-slate-300 mb-2">Banner Image</label>
              <div
                onClick={() => bannerRef.current?.click()}
                className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-500/30 transition-colors"
              >
                {storeData.banner ? (
                  <img src={storeData.banner} alt="Banner" className="w-full h-32 rounded-xl object-cover" />
                ) : (
                  <>
                    <Upload size={24} className="mx-auto text-slate-500 mb-2" />
                    <p className="text-sm text-slate-400">Click to upload banner (recommended: 1200x400)</p>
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
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
              <Phone size={18} className="text-green-400" />
            </div>
            <h2 className="text-lg font-semibold">Contact Info</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <Phone size={14} className="inline mr-1" /> WhatsApp Number
              </label>
              <input
                type="tel"
                value={storeData.whatsapp}
                onChange={(e) => handleChange('whatsapp', e.target.value)}
                placeholder="+91 98765 43210"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <Mail size={14} className="inline mr-1" /> Email
              </label>
              <input
                type="email"
                value={storeData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="store@example.com"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <MapPin size={14} className="inline mr-1" /> Address
              </label>
              <textarea
                value={storeData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="Your store address..."
                className="input-field min-h-[80px] resize-none"
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="glass-card p-6 relative overflow-hidden">
          {userData?.plan !== 'pro' && (
            <div className="absolute inset-0 bg-[#12122a]/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center">
               <Crown size={32} className="text-amber-400 mb-3" />
               <h3 className="text-lg font-bold text-white mb-2">Pro Feature</h3>
               <p className="text-sm text-slate-300 mb-4">Upgrade to Pro to enable online payments and order tracking.</p>
               <Link href="/dashboard/billing" className="btn-primary text-sm py-2 px-4">Upgrade to Pro</Link>
            </div>
          )}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <CreditCard size={18} className="text-amber-400" />
            </div>
            <h2 className="text-lg font-semibold">Payment Info</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">UPI ID</label>
              <input
                type="text"
                value={storeData.upiId}
                onChange={(e) => handleChange('upiId', e.target.value)}
                placeholder="yourname@upi"
                className="input-field"
              />
            </div>
            {storeData.upiId && (
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <p className="text-sm text-slate-400 mb-3">UPI QR Preview</p>
                <div className="w-40 h-40 rounded-xl bg-white p-3 mx-auto">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${storeData.upiId}&pn=${encodeURIComponent(storeData.name || 'Store')}`}
                    alt="UPI QR Code"
                    className="w-full h-full"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
