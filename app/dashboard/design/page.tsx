'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getStore, updateStore, StoreData } from '@/lib/store-operations';
import { HexColorPicker } from 'react-colorful';
import {
  Palette, Save, Loader2, Eye, Type, Image as ImageIcon,
  MessageCircle, ShoppingBag, Sparkles, ChevronRight, Layout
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
  { key: 'primaryColor', label: 'Primary Essence', desc: 'Used for highlights and key accents', icon: <Palette size={16} /> },
  { key: 'secondaryColor', label: 'Secondary Tone', desc: 'Complements the primary for gradients', icon: <Palette size={16} /> },
  { key: 'buttonColor', label: 'Action Color', desc: 'The color of your purchase buttons', icon: <ShoppingBag size={16} /> },
  { key: 'backgroundColor', label: 'Canvas Color', desc: 'The overall background of your store', icon: <ImageIcon size={16} /> },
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
      toast.success('Aesthetic manifest updated');
    } catch {
      toast.error('Manifest update failed');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <div className="w-12 h-12 border-2 border-[#dc143c]/10 border-t-[#dc143c] rounded-full animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#dc143c] animate-pulse">Loading Aesthetic Engine</p>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="glass-card p-16 text-center max-w-lg mx-auto mt-20">
        <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mx-auto mb-8 border border-white/10">
          <Palette size={32} className="text-[#a8908a]" />
        </div>
        <h2 className="text-2xl font-black text-white mb-3">Manifest Your Store First</h2>
        <p className="text-[#a8908a] font-bold text-sm mb-8">You need to establish your store identity before defining your unique palette.</p>
        <button onClick={() => window.location.href = '/dashboard/store'} className="btn-primary w-full">Set Up Store</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-12">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#dc143c]">Aesthetic Engine</p>
          <h1 className="text-4xl font-black text-white tracking-tight">Store Identity</h1>
          <p className="text-xs font-bold text-[#a8908a] mt-2">Define the visual signature of your digital empire.</p>
        </div>
        <button onClick={handleSave} className="btn-primary flex items-center gap-2 group w-full sm:w-auto" disabled={saving}>
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          <span className="font-black uppercase tracking-widest text-xs">Save Aesthetic</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* ── Design Controls ── */}
        <div className="space-y-8">
          {/* Color Pickers */}
          <div className="glass-card p-8">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 rounded-2xl bg-[#dc143c]/10 flex items-center justify-center border border-[#dc143c]/20">
                <Palette size={22} className="text-[#dc143c]" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">Chromatics</h2>
                <p className="text-[10px] font-bold text-[#a8908a] uppercase tracking-widest">Color Manifest</p>
              </div>
            </div>
            <div className="space-y-5">
              {colorFields.map((field) => (
                <div key={field.key} className="relative">
                  <div
                    className={`flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border transition-all cursor-pointer ${activeColorPicker === field.key ? 'border-[#dc143c] bg-[#dc143c]/5' : 'border-white/5 hover:border-white/20'}`}
                    onClick={() => setActiveColorPicker(activeColorPicker === field.key ? null : field.key)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/10" style={{ color: String(store[field.key]) }}>
                        {field.icon}
                      </div>
                      <div>
                        <p className="text-sm font-black text-white uppercase tracking-wider">{field.label}</p>
                        <p className="text-[10px] font-bold text-[#a8908a]">{field.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-black text-[#a8908a] font-mono tracking-widest">{String(store[field.key]).toUpperCase()}</span>
                      <div
                        className="w-10 h-10 rounded-xl border-2 border-white/20 shadow-xl"
                        style={{ backgroundColor: String(store[field.key]) }}
                      />
                    </div>
                  </div>
                  {activeColorPicker === field.key && (
                    <div className="mt-5 p-6 rounded-[2rem] bg-[#0d0404] border border-[#dc143c]/20 animate-in slide-in-from-top-4 duration-500">
                      <HexColorPicker
                        color={String(store[field.key])}
                        onChange={(color) => handleColorChange(field.key, color)}
                        style={{ width: '100%', height: '200px' }}
                      />
                      <div className="mt-6">
                        <input
                          type="text"
                          value={String(store[field.key])}
                          onChange={(e) => handleColorChange(field.key, e.target.value)}
                          className="input-field !bg-white/5 !py-4 text-center font-mono font-black text-lg uppercase tracking-[0.2em]"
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
          <div className="glass-card p-8">
             <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 rounded-2xl bg-[#daa520]/10 flex items-center justify-center border border-[#daa520]/20">
                <Type size={22} className="text-[#daa520]" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">Typography</h2>
                <p className="text-[10px] font-bold text-[#a8908a] uppercase tracking-widest">Voice of Brand</p>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-4 uppercase tracking-[0.2em]">Font Family Selection</label>
              <div className="grid grid-cols-2 gap-4">
                {fontOptions.map(font => (
                  <button
                    key={font}
                    onClick={() => setStore(prev => prev ? { ...prev, fontFamily: font } as StoreData : null)}
                    className={`p-4 rounded-2xl border text-sm font-bold transition-all text-left ${store.fontFamily === font ? 'bg-[#dc143c]/10 border-[#dc143c] text-white' : 'bg-white/5 border-white/5 text-[#a8908a] hover:border-white/20'}`}
                    style={{ fontFamily: font }}
                  >
                    {font}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Toggle Options */}
          <div className="glass-card p-8">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center border border-green-500/20">
                <Layout size={22} className="text-green-500" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">Visibility</h2>
                <p className="text-[10px] font-bold text-[#a8908a] uppercase tracking-widest">Component Control</p>
              </div>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Hero Banner', desc: 'Display the immersive banner image', key: 'showBanner', icon: <ImageIcon size={18} /> },
                { label: 'WhatsApp Concierge', desc: 'Floating interaction button', key: 'showWhatsappButton', icon: <MessageCircle size={18} /> }
              ].map((opt) => (
                <div key={opt.key} className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="text-[#a8908a]">{opt.icon}</div>
                    <div>
                      <p className="text-sm font-black text-white uppercase tracking-wider">{opt.label}</p>
                      <p className="text-[10px] font-bold text-[#a8908a]">{opt.desc}</p>
                    </div>
                  </div>
                  <div
                    onClick={() => setStore(prev => prev ? { ...prev, [opt.key]: !prev[opt.key as keyof StoreData] } as StoreData : null)}
                    className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-all duration-500 ${store[opt.key as keyof StoreData] ? 'bg-[#dc143c]' : 'bg-white/10'}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white transition-all duration-500 ${store[opt.key as keyof StoreData] ? 'translate-x-6' : 'translate-x-0'}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Live Preview ── */}
        <div className="sticky top-12">
          <div className="glass-card !p-0 overflow-hidden shadow-3xl border-[#dc143c]/10">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <Eye size={18} className="text-[#dc143c]" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Live Specimen</span>
              </div>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/20" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/20" />
              </div>
            </div>

            <div
              className="relative aspect-[9/16] max-h-[800px] overflow-y-auto no-scrollbar transition-all duration-700"
              style={{
                backgroundColor: store.backgroundColor,
                fontFamily: store.fontFamily,
                color: store.backgroundColor === '#ffffff' || store.backgroundColor?.startsWith('#f') ? '#0d0404' : '#ffffff',
              }}
            >
              {/* Preview Content */}
              <div className="relative pt-10 px-6 pb-20">
                 {/* Header */}
                 <div className="flex flex-col items-center text-center mb-10">
                    <div className="w-20 h-20 rounded-[2rem] bg-white/[0.05] border border-white/10 flex items-center justify-center mb-6 shadow-2xl">
                      {store.logo ? (
                        <img src={store.logo} alt="" className="w-full h-full rounded-[2rem] object-cover" />
                      ) : (
                        <ShoppingBag size={32} />
                      )}
                    </div>
                    <h3 className="text-3xl font-black tracking-tight mb-2">{store.name || 'Your Brand'}</h3>
                    <p className="text-xs font-black uppercase tracking-widest opacity-40">{store.tagline || 'Elegance Defined'}</p>
                 </div>

                 {/* Banner */}
                 {store.showBanner && (
                   <div className="aspect-[16/9] rounded-[2rem] bg-gradient-to-br mb-10 shadow-2xl overflow-hidden relative"
                    style={{ background: `linear-gradient(135deg, ${store.primaryColor}40, ${store.secondaryColor}40)` }}>
                      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black uppercase tracking-[0.3em] opacity-20">Immersive Banner</div>
                   </div>
                 )}

                 {/* Products */}
                 <div className="space-y-6">
                    <div className="flex items-center justify-between">
                       <span className="text-lg font-black tracking-tight">Collection</span>
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-30">View All</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       {[1, 2, 3, 4].map(i => (
                         <div key={i} className="space-y-3">
                            <div className="aspect-square rounded-[1.5rem] bg-white/[0.05] border border-white/5 relative overflow-hidden">
                               <div className="absolute inset-0 flex items-center justify-center opacity-10"><ShoppingBag size={24} /></div>
                            </div>
                            <div>
                               <div className="h-2 w-2/3 rounded-full bg-white/10 mb-2" />
                               <div className="h-3 w-1/3 rounded-full mb-4" style={{ backgroundColor: store.primaryColor }} />
                               <div className="w-full h-10 rounded-xl" style={{ backgroundColor: store.buttonColor }} />
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>

              {/* Floating Button */}
              {store.showWhatsappButton && (
                <div className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-[#25D366] flex items-center justify-center shadow-2xl">
                  <MessageCircle size={24} className="text-white" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
