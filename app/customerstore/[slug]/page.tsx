'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getStoreBySlug, getProducts, StoreData, ProductData, createOrder } from '@/lib/store-operations';
import Image from 'next/image';
import {
  ShoppingBag, MessageCircle, X, Star, ChevronLeft, ChevronRight,
  Phone, Mail, MapPin, Heart, Share2, ExternalLink, Loader2, Sparkles, ShoppingCart,
  ArrowRight, CreditCard
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function StorefrontPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [store, setStore] = useState<StoreData | null>(null);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<ProductData | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutProduct, setCheckoutProduct] = useState<ProductData | null>(null);
  const [checkoutForm, setCheckoutForm] = useState({ name: '', phone: '', address: '' });
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [ownerPlan, setOwnerPlan] = useState('none');

  useEffect(() => {
    const fetchStore = async () => {
      try {
        const storeData = await getStoreBySlug(slug);
        if (storeData) {
          setStore(storeData);
          const prods = await getProducts(storeData.id);
          setProducts(prods);

          // Fetch owner's plan
          try {
            const { getDoc, doc } = await import('firebase/firestore');
            const { db } = await import('@/lib/firebase');
            const userDoc = await getDoc(doc(db, 'users', storeData.ownerId));
            if (userDoc.exists()) {
              setOwnerPlan(userDoc.data().plan || 'none');
            }
          } catch (e) {
            console.error('Failed to fetch plan', e);
          }
        }
      } catch {
        // Handle error silently
      }
      setLoading(false);
    };
    fetchStore();
  }, [slug]);

  const handleWhatsAppBuy = (product: ProductData) => {
    if (!store?.whatsapp) {
      toast.error('Store has not set up WhatsApp');
      return;
    }
    const price = product.discountPrice || product.price;
    const message = encodeURIComponent(
      `Hi, I want to buy *${product.name}* (₹${price}) from ${store.name}`
    );
    const phone = store.whatsapp.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  const handleBuyNow = (product: ProductData) => {
    setCheckoutProduct(product);
    setShowCheckout(true);
    setSelectedProduct(null);
  };

  const handleCheckout = async () => {
    if (!store || !checkoutProduct) return;
    if (!checkoutForm.name || !checkoutForm.phone || !checkoutForm.address) {
      toast.error('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await createOrder(store.id, {
        customerName: checkoutForm.name,
        customerPhone: checkoutForm.phone,
        customerAddress: checkoutForm.address,
        productId: checkoutProduct.id,
        productName: checkoutProduct.name,
        amount: checkoutProduct.discountPrice || checkoutProduct.price,
        paymentStatus: 'pending',
      });
      toast.success('Order placed successfully!');
      setShowCheckout(false);
      setCheckoutForm({ name: '', phone: '', address: '' });
    } catch {
      toast.error('Failed to place order');
    }
    setSubmitting(false);
  };

  const shareStore = () => {
    if (navigator.share) {
      navigator.share({
        title: store?.name,
        text: store?.tagline,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-white/10 border-t-white rounded-full animate-spin" />
          <div className="absolute inset-0 blur-lg bg-white/20 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505]">
        <div className="text-center p-12 glass-card max-w-sm mx-4">
          <ShoppingBag size={48} className="mx-auto text-zinc-700 mb-6" />
          <h1 className="text-2xl font-black text-white mb-3">Store Not Found</h1>
          <p className="text-zinc-500 font-medium leading-relaxed mb-8">This store link is no longer active or has been moved.</p>
          <Link href="/" className="btn-primary w-full">Create Your Own Store</Link>
        </div>
      </div>
    );
  }

  const primaryColor = store.primaryColor || '#8b5cf6';
  const secondaryColor = store.secondaryColor || '#6366f1';
  const buttonColor = store.buttonColor || '#8b5cf6';
  const bgColor = store.backgroundColor || '#020617';
  const fontFamily = store.fontFamily || 'Outfit';
  const isDark = bgColor.toLowerCase() !== '#ffffff' && !bgColor.toLowerCase().startsWith('#f');
  const textColor = isDark ? '#ffffff' : '#0f172a';
  const subtextColor = isDark ? '#94a3b8' : '#64748b';
  const cardBg = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.8)';
  const cardBorder = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';

  const featuredProducts = products.filter(p => p.featured);
  const allProducts = products;

  return (
    <div
      className="min-h-screen selection:bg-white/10 transition-colors duration-500"
      style={{ backgroundColor: bgColor, fontFamily, color: textColor }}
    >
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: isDark ? '#1e1b4b' : '#ffffff',
            color: textColor,
            border: `1px solid ${cardBorder}`,
            borderRadius: '16px',
            fontSize: '14px',
            fontWeight: '600',
            backdropFilter: 'blur(10px)',
          },
        }}
      />

      {/* ── Premium Header ── */}
      <header className="relative overflow-hidden pt-8 pb-12">
         {/* Background Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150%] aspect-square -translate-y-1/2 rounded-full opacity-20 pointer-events-none"
          style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
        />
        
        <div className="relative z-10 max-w-lg mx-auto px-6">
          <div className="flex flex-col items-center text-center">
             <div className="relative mb-6">
                {store.logo ? (
                  <div className="relative group">
                    <div className="absolute inset-0 rounded-full blur-xl opacity-50 scale-110" style={{ background: primaryColor }} />
                    <img src={store.logo} alt={store.name} className="relative w-24 h-24 rounded-full object-cover border-2 border-white/20 shadow-2xl transition-transform group-hover:scale-105" />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center border border-white/10 shadow-xl">
                    <ShoppingBag size={32} className="text-white" />
                  </div>
                )}
             </div>
             
             <div className="space-y-2 mb-8">
                <h1 className="text-3xl font-black tracking-tighter leading-none">{store.name}</h1>
                {store.tagline && (
                  <p className="text-sm font-bold tracking-widest uppercase opacity-60" style={{ color: primaryColor }}>
                    {store.tagline}
                  </p>
                )}
             </div>

             <div className="flex items-center gap-3">
                <button
                  onClick={shareStore}
                  className="px-6 py-2.5 rounded-full glass border border-white/10 flex items-center gap-2 text-sm font-bold hover:bg-white/5 transition-all"
                >
                  <Share2 size={16} />
                  Share Store
                </button>
                {store.whatsapp && (
                   <a
                    href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    className="w-11 h-11 rounded-full glass border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all"
                   >
                     <Phone size={18} />
                   </a>
                )}
             </div>
          </div>
        </div>
      </header>

      {/* ── Banner ── */}
      {store.showBanner && store.banner && (
        <div className="max-w-lg mx-auto px-6 mb-12">
          <div className="relative group overflow-hidden rounded-[2rem] shadow-2xl aspect-[16/9]">
            <img
              src={store.banner}
              alt="Store Banner"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </div>
        </div>
      )}

      {/* ── Featured Showcase ── */}
      {featuredProducts.length > 0 && (
        <section className="max-w-lg mx-auto mb-12">
          <div className="px-6 flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Sparkles size={18} style={{ color: primaryColor }} />
              <h2 className="text-xl font-black tracking-tight">Handpicked</h2>
            </div>
            <div className="h-px flex-1 bg-white/5 ml-4" />
          </div>
          
          <div className="flex gap-5 overflow-x-auto pb-4 -mx-6 px-6 snap-x no-scrollbar">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => { setSelectedProduct(product); setSelectedImageIndex(0); }}
                className="snap-center shrink-0 w-64 group cursor-pointer"
              >
                <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden mb-4 shadow-xl border border-white/5">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                      <ShoppingBag size={32} className="text-zinc-800" />
                    </div>
                  )}
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl glass border border-white/10 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                     <p className="text-xs font-black uppercase tracking-widest text-center text-white">View Details</p>
                  </div>
                </div>
                <div className="px-2">
                  <h3 className="font-bold text-lg mb-1 truncate">{product.name}</h3>
                  <p className="text-xl font-black" style={{ color: primaryColor }}>₹{product.discountPrice || product.price}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── All Products Grid ── */}
      <section className="max-w-lg mx-auto px-6 pb-24">
        <div className="flex items-center gap-2 mb-8">
           <ShoppingCart size={18} className="opacity-50" />
           <h2 className="text-xl font-black tracking-tight">Collection</h2>
           <span className="text-xs font-bold px-2 py-1 rounded-md bg-white/5 ml-2 opacity-50">{allProducts.length}</span>
        </div>

        {allProducts.length === 0 ? (
          <div className="text-center py-24 glass-card">
            <ShoppingBag size={40} className="mx-auto mb-4 opacity-20" />
            <p className="font-bold opacity-30">No pieces available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {allProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => { setSelectedProduct(product); setSelectedImageIndex(0); }}
                className="group cursor-pointer"
              >
                <div className="relative aspect-square rounded-[1.5rem] overflow-hidden mb-4 border border-white/5 shadow-lg">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                      <ShoppingBag size={24} className="text-zinc-800" />
                    </div>
                  )}
                  {product.discountPrice > 0 && product.discountPrice < product.price && (
                    <div className="absolute top-3 left-3 px-2 py-1 rounded-lg text-[10px] font-black text-white bg-red-500 shadow-lg">
                      -{Math.round((1 - product.discountPrice / product.price) * 100)}%
                    </div>
                  )}
                </div>
                <div className="px-1">
                  <h3 className="font-bold text-sm mb-1 truncate leading-tight">{product.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-base" style={{ color: primaryColor }}>
                      ₹{product.discountPrice || product.price}
                    </span>
                    {product.discountPrice > 0 && product.discountPrice < product.price && (
                      <span className="text-xs line-through opacity-40">
                        ₹{product.price}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Premium Footer ── */}
      <footer className="max-w-lg mx-auto px-6 pb-12">
         <div className="glass-card p-10 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
            <p className="text-xs font-bold uppercase tracking-[0.3em] opacity-40 mb-6">Secured Shopping</p>
            <div className="flex flex-col gap-6">
               <div className="flex items-center justify-center gap-8">
                  {store.whatsapp && <Phone size={20} className="opacity-40 hover:opacity-100 transition-opacity cursor-pointer" />}
                  {store.email && <Mail size={20} className="opacity-40 hover:opacity-100 transition-opacity cursor-pointer" />}
                  {store.address && <MapPin size={20} className="opacity-40 hover:opacity-100 transition-opacity cursor-pointer" />}
               </div>
                <p className="text-[10px] font-bold opacity-30 leading-loose flex items-center justify-center gap-2">
                   Professional commerce infrastructure by <br />
                   <Image src="/instantstore logo.png" alt="" width={16} height={16} className="opacity-50" />
                   <span className="text-white/60">INSTANT STORE</span>
                </p>
            </div>
         </div>
      </footer>

      {/* ── WhatsApp Floating Action ── */}
      {store.showWhatsappButton && store.whatsapp && (
        <a
          href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
          target="_blank"
          className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-[#25D366] flex items-center justify-center shadow-2xl z-40 hover:scale-110 active:scale-95 transition-all duration-300 group"
        >
          <div className="absolute inset-0 rounded-full animate-ping bg-[#25D366] opacity-20" />
          <MessageCircle size={28} className="text-white group-hover:rotate-12 transition-transform" />
        </a>
      )}

      {/* ── Editorial Product Detail Modal ── */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setSelectedProduct(null)} />
          <div
            className="relative w-full max-w-lg max-h-[95vh] overflow-y-auto bg-[#050505] rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl border-t border-white/10 animate-in slide-in-from-bottom-10 duration-500 no-scrollbar"
            style={{ backgroundColor: bgColor }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Gallery Section */}
            <div className="relative aspect-square sm:aspect-[4/5]">
              {selectedProduct.images?.length > 0 ? (
                <img
                  src={selectedProduct.images[selectedImageIndex]}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                  <ShoppingBag size={64} className="text-zinc-800" />
                </div>
              )}
              
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-6 right-6 w-12 h-12 rounded-full glass border border-white/20 flex items-center justify-center text-white z-20 hover:bg-black/50 transition-all"
              >
                <X size={20} />
              </button>

              {selectedProduct.images?.length > 1 && (
                <>
                  <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-4 pointer-events-none">
                    <button
                      onClick={() => setSelectedImageIndex(i => Math.max(0, i - 1))}
                      className="w-10 h-10 rounded-full glass border border-white/10 flex items-center justify-center text-white pointer-events-auto hover:bg-black/40 transition-all"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={() => setSelectedImageIndex(i => Math.min(selectedProduct.images.length - 1, i + 1))}
                      className="w-10 h-10 rounded-full glass border border-white/10 flex items-center justify-center text-white pointer-events-auto hover:bg-black/40 transition-all"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 p-2 rounded-full glass border border-white/10">
                    {selectedProduct.images.map((_, i) => (
                      <div
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${i === selectedImageIndex ? 'w-6 bg-white' : 'bg-white/40'}`}
                        onClick={() => setSelectedImageIndex(i)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Information Section */}
            <div className="p-8 pb-12">
              <div className="flex flex-col gap-2 mb-8">
                <h2 className="text-3xl font-black tracking-tight leading-tight">{selectedProduct.name}</h2>
                <div className="flex items-center gap-4">
                  <span className="text-3xl font-black" style={{ color: primaryColor }}>
                    ₹{selectedProduct.discountPrice || selectedProduct.price}
                  </span>
                  {selectedProduct.discountPrice > 0 && selectedProduct.discountPrice < selectedProduct.price && (
                    <div className="flex items-center gap-3">
                      <span className="text-xl line-through opacity-30">₹{selectedProduct.price}</span>
                      <span className="px-3 py-1 rounded-full text-[10px] font-black text-white bg-red-500 uppercase tracking-widest">
                        Save {Math.round((1 - selectedProduct.discountPrice / selectedProduct.price) * 100)}%
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {selectedProduct.description && (
                <div className="mb-10">
                   <p className="text-xs font-black uppercase tracking-[0.2em] opacity-40 mb-4">Description</p>
                   <p className="text-sm font-medium leading-relaxed opacity-70">
                    {selectedProduct.description}
                   </p>
                </div>
              )}

              {/* Attributes */}
              <div className="grid grid-cols-2 gap-8 mb-12">
                  {selectedProduct.colors?.length > 0 && (
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.2em] opacity-40 mb-4">Palette</p>
                      <div className="flex flex-wrap gap-3">
                        {selectedProduct.colors.map((color, i) => (
                          <div key={i} className="w-8 h-8 rounded-full border-2 border-white/10 p-0.5">
                             <div className="w-full h-full rounded-full" style={{ backgroundColor: color }} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedProduct.sizes?.length > 0 && (
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.2em] opacity-40 mb-4">Size Guide</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedProduct.sizes.map((size, i) => (
                          <div
                            key={i}
                            className="px-4 py-2 rounded-xl text-xs font-black border border-white/10 glass"
                          >
                            {size}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>

              {/* CTA Stack */}
              <div className="flex flex-col gap-4">
                <button
                  onClick={() => handleWhatsAppBuy(selectedProduct)}
                  className="w-full py-5 rounded-[1.25rem] font-black text-white flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl shadow-green-500/20"
                  style={{ backgroundColor: '#25D366' }}
                >
                  <MessageCircle size={20} />
                  Order via WhatsApp
                </button>
                {ownerPlan === 'pro' && (
                  <button
                    onClick={() => handleBuyNow(selectedProduct)}
                    className="w-full py-5 rounded-[1.25rem] font-black text-white flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl"
                    style={{ backgroundColor: buttonColor, boxShadow: `0 10px 40px ${buttonColor}30` }}
                  >
                    <ShoppingBag size={20} />
                    Secure Checkout
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Refined Checkout Drawer ── */}
      {showCheckout && checkoutProduct && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowCheckout(false)} />
          <div
            className="relative w-full max-w-lg bg-[#050505] rounded-t-[3rem] p-8 pb-12 shadow-2xl border-t border-white/10 animate-in slide-in-from-bottom-full duration-500"
            style={{ backgroundColor: bgColor }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-8">
               <div>
                  <p className="text-xs font-black uppercase tracking-widest opacity-40 mb-1">Final Step</p>
                  <h2 className="text-2xl font-black tracking-tight">Checkout</h2>
               </div>
               <button onClick={() => setShowCheckout(false)} className="w-12 h-12 rounded-full glass border border-white/10 flex items-center justify-center">
                 <X size={20} />
               </button>
            </div>

            <div className="flex items-center gap-4 p-5 rounded-3xl glass border border-white/10 mb-8">
                {checkoutProduct.images?.[0] && (
                  <img src={checkoutProduct.images[0]} alt="" className="w-20 h-20 rounded-2xl object-cover shadow-lg" />
                )}
                <div>
                  <p className="font-bold text-lg leading-tight mb-1">{checkoutProduct.name}</p>
                  <p className="font-black text-xl" style={{ color: primaryColor }}>
                    ₹{checkoutProduct.discountPrice || checkoutProduct.price}
                  </p>
                </div>
            </div>

            <div className="space-y-6">
              {checkoutStep === 1 ? (
                <div className="space-y-5 animate-in fade-in slide-in-from-right duration-500">
                  <div>
                    <input
                      type="text"
                      value={checkoutForm.name}
                      onChange={(e) => setCheckoutForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Full Name"
                      className="w-full px-6 py-4 rounded-2xl glass border border-white/10 text-sm font-bold outline-none focus:border-white/30 transition-all"
                      style={{ color: textColor }}
                    />
                  </div>
                  <div>
                    <input
                      type="tel"
                      value={checkoutForm.phone}
                      onChange={(e) => setCheckoutForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="Phone Number"
                      className="w-full px-6 py-4 rounded-2xl glass border border-white/10 text-sm font-bold outline-none focus:border-white/30 transition-all"
                      style={{ color: textColor }}
                    />
                  </div>
                  <div>
                    <textarea
                      value={checkoutForm.address}
                      onChange={(e) => setCheckoutForm(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="Delivery Address"
                      rows={3}
                      className="w-full px-6 py-4 rounded-2xl glass border border-white/10 text-sm font-bold outline-none focus:border-white/30 transition-all resize-none"
                      style={{ color: textColor }}
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (!checkoutForm.name || !checkoutForm.phone || !checkoutForm.address) {
                        toast.error('Please fill all details');
                        return;
                      }
                      setCheckoutStep(2);
                    }}
                    className="w-full py-5 rounded-[1.5rem] font-black text-white flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl"
                    style={{ backgroundColor: buttonColor, boxShadow: `0 10px 40px ${buttonColor}40` }}
                  >
                    Proceed to Payment <ArrowRight size={18} />
                  </button>
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-left duration-500">
                  {store.upiId && (
                    <div className="space-y-6">
                      <div className="flex flex-col gap-3">
                         {/* Mobile UPI Deep Link */}
                         <a 
                            href={`upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${checkoutProduct.discountPrice || checkoutProduct.price}&cu=INR`}
                            className="md:hidden w-full py-5 rounded-2xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all"
                         >
                            <CreditCard size={20} />
                            Pay via UPI App
                         </a>
                         <p className="text-[10px] font-black text-center uppercase tracking-widest opacity-40">Or scan QR code</p>
                         
                         <div className="w-40 h-40 rounded-3xl bg-white p-3 mx-auto shadow-2xl">
                           <img
                             src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${checkoutProduct.discountPrice || checkoutProduct.price}`}
                             alt="UPI QR"
                             className="w-full h-full"
                           />
                         </div>
                      </div>
                      
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                         <p className="text-xs font-bold opacity-60">Once payment is complete, click below to place your order.</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-3">
                    <button
                      onClick={handleCheckout}
                      className="w-full py-5 rounded-[1.5rem] font-black text-white flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl"
                      style={{ backgroundColor: buttonColor, boxShadow: `0 10px 40px ${buttonColor}40` }}
                      disabled={submitting}
                    >
                      {submitting ? <Loader2 size={24} className="animate-spin" /> : <>Complete Order <ShoppingBag size={18} /></>}
                    </button>
                    <button onClick={() => setCheckoutStep(1)} className="text-xs font-bold opacity-40 hover:opacity-100 transition-opacity">
                       ← Back to details
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
