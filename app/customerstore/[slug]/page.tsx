'use client';

import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { getStoreBySlug, getProducts, StoreData, ProductData, createOrder } from '@/lib/store-operations';
import Image from 'next/image';
import {
  ShoppingBag, MessageCircle, X, Star, ChevronLeft, ChevronRight,
  Phone, Mail, MapPin, Heart, Share2, ExternalLink, Loader2, Sparkles, ShoppingCart,
  ArrowRight, CreditCard, ShieldCheck, Truck, RotateCcw, Menu
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// Helper to determine if a color is light or dark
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

  const primaryColor = store?.primaryColor || '#6366f1';
  const secondaryColor = store?.secondaryColor || '#8b5cf6';
  const bgColor = store?.backgroundColor || '#050505';
  const textColor = useMemo(() => getContrastColor(bgColor), [bgColor]);
  const isDark = textColor === '#ffffff';
  const buttonColor = store?.buttonColor || primaryColor;
  const buttonTextColor = useMemo(() => getContrastColor(buttonColor), [buttonColor]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-white/5 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-center p-6">
        <X size={64} className="text-zinc-800 mb-6 animate-pulse" />
        <h1 className="text-3xl font-black text-white mb-2 tracking-tighter">Store Not Found</h1>
        <p className="text-zinc-500 max-w-sm font-medium">The store you're looking for doesn't exist or has been removed.</p>
        <Link href="/" className="mt-10 px-8 py-4 rounded-full bg-white text-black text-xs font-black uppercase tracking-widest hover:scale-105 transition-transform">
          Return to Platform
        </Link>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen selection:bg-white/20 transition-colors duration-700" 
      style={{ 
        backgroundColor: bgColor, 
        color: textColor, 
        fontFamily: store.fontFamily || 'Outfit' 
      }}
    >
      <Toaster position="top-center" />
      
      {/* ── Editorial Navigation ── */}
      <nav className="fixed top-0 z-50 w-full px-6 py-6 md:px-12 pointer-events-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-4 group cursor-pointer backdrop-blur-3xl bg-white/5 border border-white/10 rounded-2xl p-2 pr-6">
             {store.logo && (
               <img src={store.logo} alt={store.name} className="w-10 h-10 md:w-12 md:h-12 rounded-xl object-cover shadow-2xl transition-transform group-hover:scale-110" />
             )}
             <div className="flex flex-col">
                <h1 className="text-sm md:text-base font-black tracking-tighter leading-none">{store.name}</h1>
                <p className="text-[8px] font-black uppercase tracking-[0.2em] opacity-40 mt-1">Official</p>
             </div>
          </div>
          
          <div className="flex items-center gap-3">
             <button className="w-12 h-12 rounded-2xl glass border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-90">
                <Share2 size={18} />
             </button>
             <button className="relative w-12 h-12 rounded-2xl glass border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-90">
                <ShoppingBag size={20} />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-[8px] font-black flex items-center justify-center text-white border-2 border-black">2</span>
             </button>
             <button className="md:hidden w-12 h-12 rounded-2xl glass border border-white/10 flex items-center justify-center">
                <Menu size={20} />
             </button>
          </div>
        </div>
      </nav>

      {/* ── Cinematic Hero ── */}
      <section className="relative min-h-[90vh] w-full overflow-hidden flex items-center justify-center">
         {store.banner ? (
           <div className="absolute inset-0">
              <img src={store.banner} className="w-full h-full object-cover scale-105 animate-slow-zoom" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${bgColor}00, ${bgColor}CC, ${bgColor})` }} />
           </div>
         ) : (
           <div className="absolute inset-0">
              <div className="w-full h-full opacity-30" style={{ 
                background: `radial-gradient(circle at 20% 30%, ${primaryColor}40 0%, transparent 50%), radial-gradient(circle at 80% 70%, ${secondaryColor}40 0%, transparent 50%)` 
              }} />
           </div>
         )}
         
         <div className="relative text-center px-6 max-w-4xl">
            <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.5em] opacity-40 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">Exquisite Collection</p>
            <h2 className="text-6xl md:text-[8rem] lg:text-[10rem] font-black tracking-tighter mb-8 leading-none animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
               {store.name}
            </h2>
            <p className="text-base md:text-xl font-medium opacity-60 max-w-xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
               {store.description || 'Elevating your lifestyle through curated high-end artifacts and exclusive digital commerce experiences.'}
            </p>
            
            <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-16 duration-1000 delay-700">
               <button 
                  onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all hover:scale-105 active:scale-95 flex items-center gap-3 group"
                  style={{ backgroundColor: buttonColor, color: buttonTextColor, boxShadow: `0 20px 40px ${buttonColor}30` }}
               >
                  Explore Collection <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
               </button>
               <button className="px-10 py-5 rounded-2xl glass border border-white/10 font-black text-sm uppercase tracking-widest transition-all hover:bg-white/10">
                  Our Legacy
               </button>
            </div>
         </div>
      </section>

      {/* ── Product Collection ── */}
      <section id="collection" className="max-w-7xl mx-auto px-6 md:px-12 py-32">
        <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
           <div className="max-w-2xl">
              <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-30 mb-6">Discovery Phase</p>
              <h2 className="text-4xl md:text-7xl font-black tracking-tighter leading-none mb-8">Curated <br /> Artifacts</h2>
              <p className="text-sm md:text-base opacity-40 font-medium leading-relaxed">Each piece in our collection is hand-selected to ensure it meets our rigorous standards of craftsmanship and aesthetic excellence.</p>
           </div>
           <div className="flex gap-4">
              <div className="w-14 h-14 rounded-2xl glass border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all cursor-pointer">
                 <Sparkles size={20} className="opacity-40" />
              </div>
           </div>
        </div>

        {products.length === 0 ? (
          <div className="py-32 text-center">
            <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-8">
               <ShoppingBag size={32} className="opacity-20" />
            </div>
            <p className="text-xs font-black uppercase tracking-widest opacity-20">The vault is currently empty</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12 md:gap-20">
            {products.map((product, idx) => (
              <div
                key={product.id}
                onClick={() => { setSelectedProduct(product); setSelectedImageIndex(0); }}
                className="group cursor-pointer relative"
              >
                <div className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden mb-10 shadow-2xl bg-zinc-900/50 group-hover:shadow-[0_40px_80px_rgba(0,0,0,0.5)] transition-all duration-700">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag size={32} className="text-white/5" />
                    </div>
                  )}
                  
                  {/* Glass Card Info Overlay (Mobile friendly) */}
                  <div className="absolute inset-x-4 bottom-4 p-6 rounded-[2rem] glass border border-white/10 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 backdrop-blur-3xl">
                     <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0">
                           <h3 className="font-black text-lg truncate">{product.name}</h3>
                           <p className="text-[10px] font-black uppercase tracking-widest opacity-40">View Specification</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center flex-shrink-0">
                           <ArrowRight size={18} />
                        </div>
                     </div>
                  </div>

                  {product.discountPrice > 0 && product.discountPrice < product.price && (
                    <div className="absolute top-8 right-8 px-5 py-2 rounded-full text-[10px] font-black text-white bg-red-600 shadow-2xl z-10">
                      -{Math.round((1 - product.discountPrice / product.price) * 100)}%
                    </div>
                  )}
                </div>
                
                <div className="px-2">
                   <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                         <h3 className="text-xl font-black tracking-tight">{product.name}</h3>
                         <div className="flex items-center gap-1 opacity-20">
                            <Star size={10} fill="currentColor" />
                            <span className="text-[10px] font-black">4.9</span>
                         </div>
                      </div>
                      <div className="flex items-baseline gap-4">
                         <p className="text-2xl font-black" style={{ color: primaryColor }}>
                           ₹{product.discountPrice || product.price}
                         </p>
                         {product.discountPrice > 0 && product.discountPrice < product.price && (
                           <p className="text-sm line-through opacity-20 font-bold">₹{product.price}</p>
                         )}
                      </div>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Editorial Features ── */}
      <section className="relative overflow-hidden py-32 border-y border-white/5 bg-white/[0.02]">
         <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-20">
            {[
               { icon: Truck, title: 'Priority Logistics', desc: 'Complimentary worldwide shipping on all orders over ₹10,000.' },
               { icon: ShieldCheck, title: 'Encrypted Trust', desc: 'Industry-standard security protocols for every transaction.' },
               { icon: RotateCcw, title: 'Flawless Return', desc: 'Not satisfied? Experience our seamless 14-day exchange program.' },
            ].map((feature, i) => (
               <div key={i} className="flex flex-col gap-8 group">
                  <div className="w-20 h-20 rounded-[2rem] glass border border-white/10 flex items-center justify-center transition-all group-hover:scale-110 group-hover:border-white/20">
                     <feature.icon size={28} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div>
                     <h3 className="text-xl font-black mb-4 tracking-tight">{feature.title}</h3>
                     <p className="text-sm font-medium opacity-40 leading-relaxed max-w-xs">{feature.desc}</p>
                  </div>
               </div>
            ))}
         </div>
      </section>

      {/* ── High-End Footer ── */}
      <footer className="max-w-7xl mx-auto px-6 md:px-12 py-32">
         <div className="relative p-12 md:p-32 text-center overflow-hidden rounded-[4rem] border border-white/5 bg-gradient-to-br from-white/[0.03] to-transparent">
            <div className="relative z-10">
               <div className="flex items-center justify-center gap-4 mb-16">
                  <Image src="/instantstore logo.png" alt="" width={48} height={48} className="opacity-80" />
                  <span className="text-2xl font-black tracking-tighter">INSTANT STORE</span>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-24 max-w-3xl mx-auto">
                  {store.whatsapp && (
                    <a href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" className="flex flex-col items-center gap-4 group">
                       <div className="w-16 h-16 rounded-full glass border border-white/10 flex items-center justify-center group-hover:text-green-500 transition-all">
                          <Phone size={20} />
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-30 group-hover:opacity-100">WhatsApp</span>
                    </a>
                  )}
                  {store.email && (
                    <a href={`mailto:${store.email}`} className="flex flex-col items-center gap-4 group">
                       <div className="w-16 h-16 rounded-full glass border border-white/10 flex items-center justify-center group-hover:text-blue-500 transition-all">
                          <Mail size={20} />
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-30 group-hover:opacity-100">Mail Support</span>
                    </a>
                  )}
                  {store.address && (
                    <div className="flex flex-col items-center gap-4 group cursor-pointer">
                       <div className="w-16 h-16 rounded-full glass border border-white/10 flex items-center justify-center group-hover:text-red-500 transition-all">
                          <MapPin size={20} />
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-30 group-hover:opacity-100">Our Studio</span>
                    </div>
                  )}
               </div>

               <div className="pt-24 border-t border-white/5">
                  <p className="text-[10px] font-black opacity-30 uppercase tracking-[0.4em] leading-loose">
                     {store.name} — All Rights Reserved © {new Date().getFullYear()} <br />
                     <span className="mt-4 block opacity-20">Engineered for the Modern Digital Aristocrat by Instant Store Elite</span>
                  </p>
               </div>
            </div>
         </div>
      </footer>

      {/* ── WhatsApp Floating Action ── */}
      {store.showWhatsappButton && store.whatsapp && (
        <a
          href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
          target="_blank"
          className="fixed bottom-12 right-12 w-16 h-16 md:w-24 md:h-24 rounded-full bg-[#25D366] flex items-center justify-center shadow-[0_20px_50px_rgba(37,211,102,0.3)] z-40 hover:scale-110 active:scale-95 transition-all duration-500 group"
        >
          <div className="absolute inset-0 rounded-full animate-ping bg-[#25D366] opacity-20" />
          <MessageCircle size={32} className="text-white group-hover:rotate-12 transition-transform" />
        </a>
      )}

      {/* ── Editorial Product Detail Modal ── */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 lg:p-12">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-2xl animate-in fade-in duration-700" onClick={() => setSelectedProduct(null)} />
          <div
            className="relative w-full max-w-7xl h-full sm:h-auto max-h-[95vh] overflow-hidden rounded-t-[3rem] sm:rounded-[4rem] shadow-2xl border border-white/10 animate-in slide-in-from-bottom-12 duration-1000 flex flex-col md:flex-row"
            style={{ backgroundColor: bgColor }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button Desktop */}
            <button
               onClick={() => setSelectedProduct(null)}
               className="absolute top-12 right-12 hidden md:flex w-16 h-16 rounded-full glass border border-white/10 hover:bg-white/10 transition-all items-center justify-center z-50 group active:scale-90"
            >
               <X size={24} className="group-hover:rotate-90 transition-transform" />
            </button>

            {/* Gallery Section */}
            <div className="relative w-full md:w-[60%] h-[50vh] md:h-auto overflow-hidden bg-zinc-950">
              {selectedProduct.images?.length > 0 ? (
                <img
                  src={selectedProduct.images[selectedImageIndex]}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover animate-in fade-in zoom-in-105 duration-1000"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag size={120} className="text-white/5" />
                </div>
              )}
              
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-8 right-8 w-12 h-12 rounded-2xl glass border border-white/10 flex items-center justify-center text-white z-20 md:hidden"
              >
                <X size={20} />
              </button>

              {selectedProduct.images?.length > 1 && (
                <>
                  <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-8 pointer-events-none">
                    <button
                      onClick={() => setSelectedImageIndex(i => Math.max(0, i - 1))}
                      className="w-14 h-14 rounded-2xl glass border border-white/10 flex items-center justify-center text-white pointer-events-auto hover:bg-black/60 transition-all active:scale-90"
                    >
                      <ChevronLeft size={24} />
                    </button>
                    <button
                      onClick={() => setSelectedImageIndex(i => Math.min(selectedProduct.images.length - 1, i + 1))}
                      className="w-14 h-14 rounded-2xl glass border border-white/10 flex items-center justify-center text-white pointer-events-auto hover:bg-black/60 transition-all active:scale-90"
                    >
                      <ChevronRight size={24} />
                    </button>
                  </div>
                  <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-4 p-3 rounded-full glass border border-white/10 backdrop-blur-3xl">
                    {selectedProduct.images.map((_, i) => (
                      <div
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full transition-all duration-700 cursor-pointer ${i === selectedImageIndex ? 'w-10 bg-white' : 'bg-white/20'}`}
                        onClick={() => setSelectedImageIndex(i)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Information Section */}
            <div className="w-full md:w-[40%] p-10 md:p-20 overflow-y-auto no-scrollbar relative flex flex-col justify-center">
              <div className="flex flex-col gap-6 mb-16">
                <p className="text-[10px] font-black uppercase tracking-[0.5em] opacity-40">Exclusive Offering</p>
                <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-none">{selectedProduct.name}</h2>
                <div className="flex items-center gap-8 mt-6">
                  <span className="text-5xl font-black tracking-tight" style={{ color: primaryColor }}>
                    ₹{selectedProduct.discountPrice || selectedProduct.price}
                  </span>
                  {selectedProduct.discountPrice > 0 && selectedProduct.discountPrice < selectedProduct.price && (
                    <div className="flex flex-col">
                      <span className="text-xl line-through opacity-20 font-bold">₹{selectedProduct.price}</span>
                      <span className="text-[10px] font-black text-red-600 uppercase tracking-widest mt-1">
                        -{Math.round((1 - selectedProduct.discountPrice / selectedProduct.price) * 100)}% Savings
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {selectedProduct.description && (
                <div className="mb-16">
                   <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-30 mb-6">The Narrative</p>
                   <p className="text-lg font-medium leading-relaxed opacity-60">
                    {selectedProduct.description}
                   </p>
                </div>
              )}

              {/* Attributes */}
              {(selectedProduct.colors?.length > 0 || selectedProduct.sizes?.length > 0) && (
                 <div className="grid grid-cols-1 gap-12 mb-20">
                    {selectedProduct.colors?.length > 0 && (
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30 mb-6">Colorway</p>
                        <div className="flex flex-wrap gap-4">
                          {selectedProduct.colors.map((color, i) => (
                            <div key={i} className="w-12 h-12 rounded-2xl border border-white/10 p-1.5 bg-white/5 hover:border-white/30 transition-all cursor-pointer">
                               <div className="w-full h-full rounded-xl shadow-2xl" style={{ backgroundColor: color }} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedProduct.sizes?.length > 0 && (
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30 mb-6">Sizing</p>
                        <div className="flex flex-wrap gap-3">
                          {selectedProduct.sizes.map((size, i) => (
                            <div
                              key={i}
                              className="px-8 py-4 rounded-2xl text-xs font-black border border-white/10 glass hover:bg-white/10 hover:border-white/30 transition-all cursor-pointer"
                            >
                              {size}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                 </div>
              )}

              {/* CTA Stack */}
              <div className="flex flex-col gap-4">
                <button
                  onClick={() => handleWhatsAppBuy(selectedProduct)}
                  className="w-full py-7 rounded-[2rem] font-black text-white flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl text-xs uppercase tracking-[0.2em]"
                  style={{ backgroundColor: '#25D366' }}
                >
                  <MessageCircle size={20} />
                  Acquire via WhatsApp
                </button>
                {ownerPlan === 'pro' && (
                  <button
                    onClick={() => handleBuyNow(selectedProduct)}
                    className="w-full py-7 rounded-[2rem] font-black text-white flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl text-xs uppercase tracking-[0.2em]"
                    style={{ backgroundColor: buttonColor, color: buttonTextColor, boxShadow: `0 30px 60px ${buttonColor}20` }}
                  >
                    <ShoppingBag size={20} />
                    Direct Purchase
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Refined Checkout Drawer ── */}
      {showCheckout && checkoutProduct && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center">
          <div className="absolute inset-0 bg-black/98 backdrop-blur-3xl animate-in fade-in duration-700" onClick={() => setShowCheckout(false)} />
          <div
            className="relative w-full max-w-2xl bg-[#050505] rounded-t-[4rem] p-10 md:p-16 pb-20 shadow-2xl border-t border-white/10 animate-in slide-in-from-bottom-full duration-1000"
            style={{ backgroundColor: bgColor }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-16">
               <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.5em] opacity-30 mb-4">Transaction Hub</p>
                  <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-none">Checkout</h2>
               </div>
               <button onClick={() => setShowCheckout(false)} className="w-16 h-16 rounded-full glass border border-white/10 flex items-center justify-center opacity-40 hover:opacity-100 transition-all active:scale-90">
                 <X size={24} />
               </button>
            </div>

            <div className="flex items-center gap-8 p-8 rounded-[3rem] glass border border-white/10 mb-16">
                {checkoutProduct.images?.[0] && (
                  <img src={checkoutProduct.images[0]} alt="" className="w-32 h-32 rounded-[2rem] object-cover shadow-2xl border border-white/10" />
                )}
                <div className="min-w-0">
                  <p className="font-black text-2xl leading-none mb-4 truncate">{checkoutProduct.name}</p>
                  <div className="flex items-center gap-4">
                     <p className="font-black text-3xl" style={{ color: primaryColor }}>
                       ₹{checkoutProduct.discountPrice || checkoutProduct.price}
                     </p>
                     <span className="text-[10px] font-black uppercase tracking-widest opacity-20">Secure Order</span>
                  </div>
                </div>
            </div>

            <div className="space-y-10">
              {checkoutStep === 1 ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-right duration-1000">
                  <div className="space-y-4">
                    <input
                      type="text"
                      value={checkoutForm.name}
                      onChange={(e) => setCheckoutForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Recipient Full Name"
                      className="w-full px-10 py-6 rounded-[2rem] glass border border-white/10 text-base font-bold outline-none focus:border-white/30 transition-all placeholder:opacity-20"
                      style={{ color: textColor }}
                    />
                    <input
                      type="tel"
                      value={checkoutForm.phone}
                      onChange={(e) => setCheckoutForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="Primary Contact Number"
                      className="w-full px-10 py-6 rounded-[2rem] glass border border-white/10 text-base font-bold outline-none focus:border-white/30 transition-all placeholder:opacity-20"
                      style={{ color: textColor }}
                    />
                    <textarea
                      value={checkoutForm.address}
                      onChange={(e) => setCheckoutForm(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="Detailed Delivery Address"
                      rows={4}
                      className="w-full px-10 py-8 rounded-[3rem] glass border border-white/10 text-base font-bold outline-none focus:border-white/30 transition-all resize-none placeholder:opacity-20"
                      style={{ color: textColor }}
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (!checkoutForm.name || !checkoutForm.phone || !checkoutForm.address) {
                        toast.error('Details mandatory for shipping');
                        return;
                      }
                      setCheckoutStep(2);
                    }}
                    className="w-full py-8 rounded-[2.5rem] font-black text-white flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl text-xs uppercase tracking-[0.3em]"
                    style={{ backgroundColor: buttonColor, color: buttonTextColor, boxShadow: `0 30px 60px ${buttonColor}30` }}
                  >
                    Proceed to Payment <ArrowRight size={20} />
                  </button>
                </div>
              ) : (
                <div className="space-y-12 animate-in fade-in slide-in-from-left duration-1000">
                  {store.upiId && (
                    <div className="space-y-12">
                      <div className="flex flex-col gap-10">
                         <a 
                            href={`upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${checkoutProduct.discountPrice || checkoutProduct.price}&cu=INR`}
                            className="md:hidden w-full py-8 rounded-[2.5rem] bg-indigo-600 text-white font-black text-xs flex items-center justify-center gap-4 shadow-2xl active:scale-95 transition-all uppercase tracking-widest"
                         >
                            <CreditCard size={24} />
                            Open UPI Gateway
                         </a>
                         
                         <div className="relative group mx-auto">
                            <div className="absolute -inset-10 bg-white/[0.02] rounded-[4rem] blur-3xl" />
                            <div className="relative w-56 h-56 md:w-64 md:h-64 rounded-[3.5rem] bg-white p-8 shadow-2xl border border-white/10">
                              <img
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${checkoutProduct.discountPrice || checkoutProduct.price}`}
                                alt="UPI QR"
                                className="w-full h-full"
                              />
                            </div>
                         </div>
                         <p className="text-[10px] font-black text-center uppercase tracking-[0.5em] opacity-20">Instant Settlement QR</p>
                      </div>
                      
                      <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 text-center">
                         <p className="text-sm font-medium opacity-40 leading-relaxed">Validate your payment through your banking application. Once authorized, confirm your order below.</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-6">
                    <button
                      onClick={handleCheckout}
                      className="w-full py-8 rounded-[2.5rem] font-black text-white flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl text-xs uppercase tracking-[0.3em]"
                      style={{ backgroundColor: buttonColor, color: buttonTextColor, boxShadow: `0 30px 60px ${buttonColor}30` }}
                      disabled={submitting}
                    >
                      {submitting ? <Loader2 size={28} className="animate-spin" /> : <>Complete Order <ShieldCheck size={20} /></>}
                    </button>
                    <button onClick={() => setCheckoutStep(1)} className="text-[10px] font-black uppercase tracking-[0.4em] opacity-20 hover:opacity-100 transition-all flex items-center justify-center gap-3">
                       <ChevronLeft size={14} /> Back to Identity
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      <style jsx global>{`
        @keyframes slow-zoom {
          from { transform: scale(1.05); }
          to { transform: scale(1.2); }
        }
        .animate-slow-zoom {
          animation: slow-zoom 20s infinite alternate ease-in-out;
        }
        .glass {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
