'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getStore, updateStore, StoreData } from '@/lib/store-operations';
import { HexColorPicker } from 'react-colorful';
import {
  Palette, Save, Loader2, Eye, Type, Image as ImageIcon,
  MessageCircle, ShoppingBag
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
}

const colorFields: ColorField[] = [
  { key: 'primaryColor', label: 'Primary Color', icon: <Palette size={16} /> },
  { key: 'secondaryColor', label: 'Secondary Color', icon: <Palette size={16} /> },
  { key: 'buttonColor', label: 'Button Color', icon: <ShoppingBag size={16} /> },
  { key: 'backgroundColor', label: 'Background Color', icon: <ImageIcon size={16} /> },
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
      toast.success('Design saved!');
    } catch {
      toast.error('Failed to save');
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

  if (!store) {
    return (
      <div className="glass-card p-12 text-center">
        <Palette size={40} className="mx-auto text-slate-500 mb-4" />
        <h2 className="text-xl font-bold mb-2">Set up your store first</h2>
        <p className="text-slate-400 text-sm">You need to create a store before customizing the design.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Store Design</h1>
          <p className="text-slate-400 text-sm mt-1">Customize your store&apos;s look and feel</p>
        </div>
        <button onClick={handleSave} className="btn-primary" disabled={saving}>
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Save Design
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Design Controls ── */}
        <div className="space-y-6">
          {/* Color Pickers */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                <Palette size={18} className="text-indigo-400" />
              </div>
              <h2 className="text-lg font-semibold">Colors</h2>
            </div>
            <div className="space-y-4">
              {colorFields.map((field) => (
                <div key={field.key} className="relative">
                  <div
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/8 transition-colors"
                    onClick={() => setActiveColorPicker(activeColorPicker === field.key ? null : field.key)}
                  >
                    <div className="flex items-center gap-3">
                      {field.icon}
                      <span className="text-sm font-medium">{field.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400 font-mono">{String(store[field.key])}</span>
                      <div
                        className="w-8 h-8 rounded-lg border-2 border-white/20"
                        style={{ backgroundColor: String(store[field.key]) }}
                      />
                    </div>
                  </div>
                  {activeColorPicker === field.key && (
                    <div className="mt-3 p-4 rounded-xl bg-[#16162a] border border-white/10">
                      <HexColorPicker
                        color={String(store[field.key])}
                        onChange={(color) => handleColorChange(field.key, color)}
                        style={{ width: '100%' }}
                      />
                      <div className="mt-3 flex items-center gap-2">
                        <input
                          type="text"
                          value={String(store[field.key])}
                          onChange={(e) => handleColorChange(field.key, e.target.value)}
                          className="input-field !py-2 text-sm font-mono"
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
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Type size={18} className="text-purple-400" />
              </div>
              <h2 className="text-lg font-semibold">Typography</h2>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Font Family</label>
              <select
                value={store.fontFamily}
                onChange={(e) => setStore(prev => prev ? { ...prev, fontFamily: e.target.value } as StoreData : null)}
                className="input-field cursor-pointer"
              >
                {fontOptions.map(font => (
                  <option key={font} value={font} style={{ fontFamily: font, background: '#16162a' }}>{font}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Toggle Options */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                <Eye size={18} className="text-green-400" />
              </div>
              <h2 className="text-lg font-semibold">Display Options</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3">
                  <ImageIcon size={16} className="text-slate-400" />
                  <div>
                    <p className="text-sm font-medium">Show banner on homepage</p>
                    <p className="text-xs text-slate-500">Display the banner image on your store</p>
                  </div>
                </div>
                <div
                  onClick={() => setStore(prev => prev ? { ...prev, showBanner: !prev.showBanner } as StoreData : null)}
                  className={`toggle-switch ${store.showBanner ? 'active' : ''}`}
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3">
                  <MessageCircle size={16} className="text-slate-400" />
                  <div>
                    <p className="text-sm font-medium">Show WhatsApp floating button</p>
                    <p className="text-xs text-slate-500">Adds a WhatsApp button on your store</p>
                  </div>
                </div>
                <div
                  onClick={() => setStore(prev => prev ? { ...prev, showWhatsappButton: !prev.showWhatsappButton } as StoreData : null)}
                  className={`toggle-switch ${store.showWhatsappButton ? 'active' : ''}`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Live Preview ── */}
        <div className="glass-card p-6 sticky top-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
              <Eye size={18} className="text-cyan-400" />
            </div>
            <h2 className="text-lg font-semibold">Live Preview</h2>
          </div>

          <div
            className="rounded-2xl overflow-hidden border border-white/10"
            style={{
              backgroundColor: store.backgroundColor,
              fontFamily: store.fontFamily,
              color: store.backgroundColor === '#ffffff' || store.backgroundColor?.startsWith('#f') ? '#1a1a2e' : '#ffffff',
            }}
          >
            {/* Preview Header */}
            <div
              className="p-4 flex items-center gap-3"
              style={{ background: `linear-gradient(135deg, ${store.primaryColor}, ${store.secondaryColor})` }}
            >
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                {store.logo ? (
                  <img src={store.logo} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <ShoppingBag size={18} className="text-white" />
                )}
              </div>
              <div>
                <p className="font-bold text-white text-sm">{store.name || 'Your Store'}</p>
                <p className="text-xs text-white/70">{store.tagline || 'Your tagline here'}</p>
              </div>
            </div>

            {/* Preview Banner */}
            {store.showBanner && (
              <div className="h-24" style={{ background: `linear-gradient(135deg, ${store.primaryColor}40, ${store.secondaryColor}40)` }} />
            )}

            {/* Preview Products */}
            <div className="p-4">
              <p className="font-semibold text-sm mb-3">Products</p>
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map(i => (
                  <div
                    key={i}
                    className="rounded-xl overflow-hidden"
                    style={{ border: `1px solid ${store.primaryColor}20` }}
                  >
                    <div className="h-16" style={{ backgroundColor: `${store.primaryColor}10` }} />
                    <div className="p-2">
                      <div className="h-2 rounded-full mb-1.5" style={{ backgroundColor: `${store.primaryColor}30`, width: '70%' }} />
                      <div className="h-2 rounded-full" style={{ backgroundColor: `${store.primaryColor}20`, width: '40%' }} />
                      <button
                        className="w-full mt-2 py-1.5 rounded-lg text-white text-[10px] font-semibold"
                        style={{ backgroundColor: store.buttonColor }}
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview WhatsApp Button */}
            {store.showWhatsappButton && (
              <div className="p-4">
                <div className="flex justify-end">
                  <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center shadow-lg">
                    <MessageCircle size={20} className="text-white" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
