'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getStore, updateStore, StoreData } from '@/lib/store-operations';
import { HexColorPicker } from 'react-colorful';
import {
  Palette, Save, Loader2, Eye, Type, Image as ImageIcon,
  MessageCircle, ShoppingBag, ChevronRight, Layout
} from 'lucide-react';
import toast from 'react-hot-toast';

const fontOptions = [
  'Inter', 'Outfit', 'Roboto', 'Poppins', 'Playfair Display',
  'Nunito', 'Lato', 'Open Sans', 'Montserrat', 'Raleway',
];

interface ColorField {
  key: keyof StoreData;
  label: string;
  icon: React.ReactNode;
  desc: string;
}

const colorFields: ColorField[] = [
  { key: 'primaryColor', label: 'Primary Color', desc: 'Used for highlights and accents', icon: <Palette size={16} /> },
  { key: 'secondaryColor', label: 'Secondary Color', desc: 'Used for gradients and details', icon: <Palette size={16} /> },
  { key: 'buttonColor', label: 'Button Color', desc: 'The color of your purchase buttons', icon: <ShoppingBag size={16} /> },
  { key: 'backgroundColor', label: 'Background Color', desc: 'The main background of your store', icon: <ImageIcon size={16} /> },
];

export default function StoreDesignPage() {
  const { userData } = useAuth();
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeColorPicker, setActiveColorPicker] = useState<string | null>(null);

  useEffect(() => {
    const fetchStore = async () => {
      if (userData?.storeId) {
        const data = await getStore(userData.storeId);
        setStore(data);
      }
      setLoading(false);
    };
    fetchStore();
  }, [userData]);

  const handleColorChange = (key: string, value: string) => {
    setStore(prev => prev ? { ...prev, [key]: value } as StoreData : null);
  };

  const handleSave = async () => {
    if (!userData?.storeId || !store) return;
    setSaving(true);
    try {
      await updateStore(userData.storeId, {
        primaryColor: store.primaryColor,
        secondaryColor: store.secondaryColor,
        buttonColor: store.buttonColor,
        backgroundColor: store.backgroundColor,
        fontFamily: store.fontFamily,
        showBanner: store.showBanner,
        showWhatsappButton: store.showWhatsappButton,
      });
      toast.success('Design settings saved!');
    } catch {
      toast.error('Failed to save design');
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

  if (!store) {
    return (
      <div className="glass-card p-12 text-center max-w-lg mx-auto mt-20">
        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6 border border-white/10">
          <Palette size={24} className="text-[#a8908a]" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Setup Your Store First</h2>
        <p className="text-[#a8908a] text-sm mb-8">You need to create a store before customizing the design.</p>
        <button onClick={() => window.location.href = '/dashboard/store'} className="btn-primary w-full">Go to Store Setup</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Store Design</h1>
          <p className="text-sm font-medium text-[#a8908a] mt-1">Customize your store look and feel</p>
        </div>
        <button onClick={handleSave} className="btn-primary flex items-center gap-2 w-full sm:w-auto" disabled={saving}>
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          <span className="font-bold">Save Design</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ── Design Controls ── */}
        <div className="space-y-6">
          {/* Color Pickers */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-[#dc143c]/10 flex items-center justify-center border border-[#dc143c]/20">
                <Palette size={18} className="text-[#dc143c]" />
              </div>
              <h2 className="text-lg font-bold text-white">Store Colors</h2>
            </div>
            <div className="space-y-4">
              {colorFields.map((field) => (
                <div key={field.key} className="relative">
                  <div
                    className={`flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border transition-all cursor-pointer ${activeColorPicker === field.key ? 'border-[#dc143c] bg-[#dc143c]/5' : 'border-white/5 hover:border-white/10'}`}
                    onClick={() => setActiveColorPicker(activeColorPicker === field.key ? null : field.key)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-white/40" style={{ color: activeColorPicker === field.key ? '#dc143c' : undefined }}>
                        {field.icon}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{field.label}</p>
                        <p className="text-[10px] font-medium text-[#a8908a]">{field.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-[#a8908a] font-mono">{String(store[field.key]).toUpperCase()}</span>
                      <div
                        className="w-8 h-8 rounded-lg border border-white/10"
                        style={{ backgroundColor: String(store[field.key]) }}
                      />
                    </div>
                  </div>
                  {activeColorPicker === field.key && (
                    <div className="mt-4 p-4 rounded-2xl bg-[#0d0404] border border-[#dc143c]/20 animate-in slide-in-from-top-2 duration-300">
                      <HexColorPicker
                        color={String(store[field.key])}
                        onChange={(color) => handleColorChange(field.key, color)}
                        style={{ width: '100%', height: '180px' }}
                      />
                      <div className="mt-4">
                        <input
                          type="text"
                          value={String(store[field.key])}
                          onChange={(e) => handleColorChange(field.key, e.target.value)}
                          className="input-field !bg-white/5 !py-3 text-center font-mono font-bold text-sm uppercase tracking-widest"
                          placeholder="#000000"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Font Selection */}
          <div className="glass-card p-6">
             <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-[#daa520]/10 flex items-center justify-center border border-[#daa520]/20">
                <Type size={18} className="text-[#daa520]" />
              </div>
              <h2 className="text-lg font-bold text-white">Typography</h2>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-3 uppercase tracking-widest">Select Font</label>
              <div className="grid grid-cols-2 gap-3">
                {fontOptions.map(font => (
                  <button
                    key={font}
                    onClick={() => setStore(prev => prev ? { ...prev, fontFamily: font } as StoreData : null)}
                    className={`p-3 rounded-xl border text-sm font-medium transition-all text-left ${store.fontFamily === font ? 'bg-[#dc143c]/10 border-[#dc143c] text-white' : 'bg-white/5 border-white/5 text-[#a8908a] hover:border-white/10'}`}
                    style={{ fontFamily: font }}
                  >
                    {font}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Toggle Options */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/20">
                <Layout size={18} className="text-green-500" />
              </div>
              <h2 className="text-lg font-bold text-white">Other Settings</h2>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Show Banner', desc: 'Display your store banner image', key: 'showBanner', icon: <ImageIcon size={16} /> },
                { label: 'WhatsApp Button', desc: 'Show WhatsApp floating button', key: 'showWhatsappButton', icon: <MessageCircle size={16} /> }
              ].map((opt) => (
                <div key={opt.key} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="text-[#a8908a]">{opt.icon}</div>
                    <div>
                      <p className="text-sm font-bold text-white">{opt.label}</p>
                      <p className="text-[10px] font-medium text-[#a8908a]">{opt.desc}</p>
                    </div>
                  </div>
                  <div
                    onClick={() => setStore(prev => prev ? { ...prev, [opt.key]: !prev[opt.key as keyof StoreData] } as StoreData : null)}
                    className={`w-10 h-5 rounded-full p-1 cursor-pointer transition-all duration-300 ${store[opt.key as keyof StoreData] ? 'bg-[#dc143c]' : 'bg-white/10'}`}
                  >
                    <div className={`w-3 h-3 rounded-full bg-white transition-all duration-500 ${store[opt.key as keyof StoreData] ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Live Preview ── */}
        <div className="sticky top-12">
          <div className="glass-card !p-0 overflow-hidden border-white/10">
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <Eye size={16} className="text-[#dc143c]" />
                <span className="text-xs font-bold text-white">Live Preview</span>
              </div>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500/20" />
                <div className="w-2 h-2 rounded-full bg-amber-500/20" />
                <div className="w-2 h-2 rounded-full bg-green-500/20" />
              </div>
            </div>

            <div
              className="relative aspect-[9/16] max-h-[700px] overflow-y-auto no-scrollbar transition-all duration-500"
              style={{
                backgroundColor: store.backgroundColor,
                fontFamily: store.fontFamily,
                color: store.backgroundColor === '#ffffff' || store.backgroundColor?.startsWith('#f') ? '#0d0404' : '#ffffff',
              }}
            >
              {/* Preview Content */}
              <div className="relative pt-8 px-5 pb-16">
                 {/* Header */}
                 <div className="flex flex-col items-center text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center mb-4">
                      {store.logo ? (
                        <img src={store.logo} alt="" className="w-full h-full rounded-2xl object-cover" />
                      ) : (
                        <ShoppingBag size={24} />
                      )}
                    </div>
                    <h3 className="text-2xl font-bold tracking-tight mb-1">{store.name || 'Store Name'}</h3>
                    <p className="text-[10px] font-medium opacity-40 uppercase tracking-widest">{store.tagline || 'Tagline goes here'}</p>
                 </div>

                 {/* Banner */}
                 {store.showBanner && (
                   <div className="aspect-[16/9] rounded-2xl bg-gradient-to-br mb-8 relative overflow-hidden"
                    style={{ background: `linear-gradient(135deg, ${store.primaryColor}30, ${store.secondaryColor}30)` }}>
                      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold uppercase tracking-widest opacity-20">Banner Image</div>
                   </div>
                 )}

                 {/* Products */}
                 <div className="space-y-4">
                    <div className="flex items-center justify-between">
                       <span className="text-base font-bold">New Arrivals</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                       {[1, 2, 3, 4].map(i => (
                         <div key={i} className="space-y-2">
                            <div className="aspect-square rounded-xl bg-white/[0.05] border border-white/5 flex items-center justify-center">
                               <ShoppingBag size={20} className="opacity-10" />
                            </div>
                            <div>
                               <div className="h-2 w-2/3 rounded-full bg-white/10 mb-1.5" />
                               <div className="h-3 w-1/3 rounded-full mb-3" style={{ backgroundColor: store.primaryColor }} />
                               <div className="w-full h-8 rounded-lg" style={{ backgroundColor: store.buttonColor }} />
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>

              {/* Floating Button */}
              {store.showWhatsappButton && (
                <div className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-[#25D366] flex items-center justify-center shadow-lg">
                  <MessageCircle size={20} className="text-white" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
