'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getStore, updateStore, StoreData } from '@/lib/store-operations';
import { HexColorPicker } from 'react-colorful';
import {
  Palette, Save, Loader2, Eye, Type, Image as ImageIcon,
  MessageCircle, ShoppingBag, ChevronRight, Layout, Share2, Sparkles, ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

function getContrastColor(hexColor: string) {
  if (!hexColor) return '#ffffff';
  let hex = hexColor.replace('#', '');
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return (yiq >= 128) ? '#000000' : '#ffffff';
}

const fonts = [
  { name: 'Outfit (Modern & Bold)', value: 'Outfit' },
  { name: 'Playfair (Luxury Editorial)', value: 'Playfair Display' },
  { name: 'Cormorant (High-End Serif)', value: 'Cormorant Garamond' },
  { name: 'Montserrat (Classic Premium)', value: 'Montserrat' },
  { name: 'Manrope (Modern Minimalist)', value: 'Manrope' },
  { name: 'Inter (System Clean)', value: 'Inter' },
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
        <div className="w-10 h-10 border-2 border-[var(--border-color)] border-t-[var(--accent-indigo)] rounded-full animate-spin" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="card p-12 text-center max-w-lg mx-auto mt-20 bg-white">
        <div className="w-16 h-16 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center mx-auto mb-6 border border-[var(--border-color)]">
          <Palette size={24} className="text-[var(--fg-muted)]" />
        </div>
        <h2 className="text-xl font-bold text-[var(--fg-primary)] mb-2">Setup Your Store First</h2>
        <p className="text-[var(--fg-secondary)] text-sm mb-8">You need to create a store before customizing the design.</p>
        <button onClick={() => window.location.href = '/dashboard/store'} className="btn-primary w-full cursor-pointer min-h-[44px]">Go to Store Setup</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--fg-primary)] tracking-tight uppercase">Store Design</h1>
          <p className="text-sm font-bold text-[var(--fg-secondary)] mt-1">Customize your store look and feel</p>
        </div>
        <button onClick={handleSave} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer min-h-[44px]" disabled={saving}>
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          <span className="font-bold">Save Design</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ── Design Controls ── */}
        <div className="space-y-6">
          {/* Color Pickers */}
          <div className="card p-6 bg-white border-[var(--border-color)]">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-[var(--accent-indigo-light)] flex items-center justify-center border border-[var(--accent-indigo)]/20">
                <Palette size={18} className="text-[var(--accent-indigo)]" />
              </div>
              <h2 className="text-lg font-bold text-[var(--fg-primary)]">Store Colors</h2>
            </div>
            <div className="space-y-4">
              {colorFields.map((field) => (
                <div key={field.key} className="relative">
                  <div
                    className={`flex items-center justify-between p-4 rounded-lg bg-[var(--bg-surface)] border transition-all cursor-pointer min-h-[44px] ${activeColorPicker === field.key ? 'border-[var(--accent-indigo)] bg-[var(--accent-indigo-light)]' : 'border-[var(--border-color)] hover:border-[var(--accent-indigo)]/50'}`}
                    onClick={() => setActiveColorPicker(activeColorPicker === field.key ? null : field.key)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-[var(--fg-muted)]" style={{ color: activeColorPicker === field.key ? 'var(--accent-indigo)' : undefined }}>
                        {field.icon}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[var(--fg-primary)]">{field.label}</p>
                        <p className="text-[10px] font-bold text-[var(--fg-secondary)]">{field.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-[var(--fg-muted)] font-mono-ui">{String(store[field.key]).toUpperCase()}</span>
                      <div
                        className="w-8 h-8 rounded-lg border border-[var(--border-color)] shadow-sm"
                        style={{ backgroundColor: String(store[field.key]) }}
                      />
                    </div>
                  </div>
                  {activeColorPicker === field.key && (
                    <div className="mt-4 p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] animate-in slide-in-from-top-2 duration-300">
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
                          className="input-field !py-3 text-center font-mono-ui font-bold text-sm uppercase tracking-widest"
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
          <div className="card p-6 bg-white border-[var(--border-color)]">
             <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-[var(--accent-amber-light)] flex items-center justify-center border border-[#D97706]/20">
                <Type size={18} className="text-[#D97706]" />
              </div>
              <h2 className="text-lg font-bold text-[var(--fg-primary)]">Typography</h2>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-3 uppercase tracking-widest">Select Font</label>
              <div className="grid grid-cols-2 gap-3">
                {fonts.map(font => (
                  <button
                    key={font.value}
                    onClick={() => setStore(prev => prev ? { ...prev, fontFamily: font.value } as StoreData : null)}
                    className={`p-4 rounded-lg border text-sm font-black transition-all text-left flex flex-col gap-1 cursor-pointer min-h-[44px] ${store.fontFamily === font.value ? 'bg-[var(--accent-indigo-light)] border-[var(--accent-indigo)] text-[var(--accent-indigo)]' : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--fg-secondary)] hover:border-[var(--accent-indigo)]/50'}`}
                    style={{ fontFamily: font.value }}
                  >
                    <span className="text-xs opacity-50 uppercase tracking-tighter">{font.name.split(' (')[0]}</span>
                    <span className="text-base tracking-tight">{font.value}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Toggle Options */}
          <div className="card p-6 bg-white border-[var(--border-color)]">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-[var(--accent-emerald-light)] flex items-center justify-center border border-[var(--accent-emerald)]/20">
                <Layout size={18} className="text-[var(--accent-emerald)]" />
              </div>
              <h2 className="text-lg font-bold text-[var(--fg-primary)]">Other Settings</h2>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Show Banner', desc: 'Display your store banner image', key: 'showBanner', icon: <ImageIcon size={16} /> },
                { label: 'WhatsApp Button', desc: 'Show WhatsApp floating button', key: 'showWhatsappButton', icon: <MessageCircle size={16} /> }
              ].map((opt) => (
                <div key={opt.key} className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] min-h-[44px]">
                  <div className="flex items-center gap-3">
                    <div className="text-[var(--fg-muted)]">{opt.icon}</div>
                    <div>
                      <p className="text-sm font-bold text-[var(--fg-primary)]">{opt.label}</p>
                      <p className="text-[10px] font-bold text-[var(--fg-secondary)]">{opt.desc}</p>
                    </div>
                  </div>
                  <div
                    onClick={() => setStore(prev => prev ? { ...prev, [opt.key]: !prev[opt.key as keyof StoreData] } as StoreData : null)}
                    className={`w-11 h-6 rounded-full p-0.5 cursor-pointer transition-all duration-300 flex items-center min-h-[44px] ${store[opt.key as keyof StoreData] ? 'bg-[var(--accent-indigo)]' : 'bg-[var(--border-color)]'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-all duration-300 ${store[opt.key as keyof StoreData] ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Live Preview ── */}
        <div className="sticky top-12">
          <div className="card !p-0 overflow-hidden border-[var(--border-color)] shadow-xl bg-white">
            <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-surface)]">
              <div className="flex items-center gap-2">
                <Eye size={16} className="text-[var(--accent-indigo)]" />
                <span className="text-xs font-black uppercase tracking-widest text-[var(--fg-primary)]">Live Preview</span>
              </div>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
              </div>
            </div>

            <div
              className="relative aspect-[9/16] max-h-[750px] overflow-y-auto no-scrollbar transition-all duration-700"
              style={{
                backgroundColor: store.backgroundColor,
                fontFamily: store.fontFamily,
                color: getContrastColor(store.backgroundColor || '#000000'),
              }}
            >
              {/* Preview Content */}
              <div className="relative">
                 {/* Navigation Preview */}
                 <div className="sticky top-0 z-10 px-4 py-4 flex items-center justify-between bg-white/90 border-b border-black/5">
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-lg bg-black/5 flex items-center justify-center">
                          {store.logo ? <img src={store.logo} className="w-full h-full rounded-lg object-cover" /> : <ShoppingBag size={14} />}
                       </div>
                       <span className="text-[10px] font-black tracking-tighter truncate max-w-[80px] text-inherit">{store.name || 'Store'}</span>
                    </div>
                    <div className="flex gap-2">
                       <div className="w-7 h-7 rounded-lg bg-black/5 border border-black/10 flex items-center justify-center text-inherit"><Share2 size={12} /></div>
                       <div className="w-7 h-7 rounded-lg bg-black/5 border border-black/10 flex items-center justify-center text-inherit"><ShoppingBag size={12} /></div>
                    </div>
                 </div>

                 <div className="p-5">
                    {/* Hero Preview */}
                    <div className="relative h-48 rounded-lg overflow-hidden mb-12 flex items-center justify-center text-center px-4">
                       <div className="absolute inset-0 opacity-40" style={{ 
                          background: `radial-gradient(circle at 20% 30%, ${store.primaryColor}40 0%, transparent 50%), radial-gradient(circle at 80% 70%, ${store.secondaryColor}40 0%, transparent 50%)` 
                       }} />
                       <div className="relative">
                          <p className="text-[6px] font-black uppercase tracking-[0.4em] opacity-40 mb-2">Curated Intelligence</p>
                          <h4 className="text-3xl font-black tracking-tighter leading-[0.8] mb-3 uppercase" style={{ 
                            background: `linear-gradient(to bottom right, #1e293b, ${store.primaryColor})`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                          }}>{store.name || 'The Collection'}</h4>
                          <p className="text-[8px] font-medium opacity-40 max-w-[150px] mx-auto leading-relaxed">Redefining digital commerce through curated aesthetics.</p>
                       </div>
                    </div>

                    {/* Products Grid Preview */}
                    <div className="space-y-6">
                       <div className="flex items-end justify-between">
                          <h4 className="text-lg font-black tracking-tighter leading-none">Curated <br /> Pieces</h4>
                          <Sparkles size={14} className="opacity-20" />
                       </div>
                       <div className="grid grid-cols-2 gap-6">
                          {[1, 2, 3, 4].map(i => (
                            <div key={i} className="group">
                               <div className="aspect-[4/5] rounded-lg bg-black/5 border border-black/10 mb-3 relative overflow-hidden">
                                  <div className="absolute inset-0 flex items-center justify-center">
                                     <ImageIcon size={24} className="opacity-10" />
                                  </div>
                                  <div className="absolute inset-x-2 bottom-2 p-2 rounded-lg bg-white/80 border border-black/5 opacity-0 group-hover:opacity-100 transition-all">
                                     <div className="w-full h-4 rounded-lg flex items-center justify-center" style={{ backgroundColor: store.buttonColor }}>
                                        <ArrowRight size={10} style={{ color: getContrastColor(store.buttonColor || '#000000') }} />
                                     </div>
                                  </div>
                               </div>
                               <div className="px-1">
                                  <div className="h-2 w-2/3 rounded-full bg-black/10 mb-2" />
                                  <div className="h-3 w-1/3 rounded-full" style={{ backgroundColor: store.primaryColor }} />
                                </div>
                            </div>
                          ))}
                       </div>
                    </div>

                    {/* Footer Preview */}
                    <div className="mt-16 pt-10 border-t border-black/10 text-center">
                       <div className="flex items-center justify-center gap-2 mb-6">
                          <div className="w-6 h-6 rounded-lg bg-black/5" />
                          <span className="text-[8px] font-black tracking-tighter text-inherit">INSTANT STORE</span>
                       </div>
                       <p className="text-[6px] font-black opacity-20 uppercase tracking-[0.3em] text-inherit">All Rights Reserved © 2026</p>
                    </div>
                 </div>
              </div>

              {/* Floating Button Preview */}
              {store.showWhatsappButton && (
                <div className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-[#25D366] flex items-center justify-center shadow-xl">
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
