'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getStoreBySlug, getProducts, StoreData, ProductData, createOrder } from '@/lib/store-operations';
import Image from 'next/image';
import {
  ShoppingBag, MessageCircle, X, Star, ChevronLeft, ChevronRight,
  Phone, Mail, MapPin, Heart, Share2, ExternalLink, Loader2, Sparkles, ShoppingCart,
  ArrowRight, CreditCard, ShieldCheck, Truck, RotateCcw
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-white/10 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-center p-6">
        <X size={64} className="text-zinc-800 mb-6" />
        <h1 className="text-2xl font-black text-white mb-2">Store Not Found</h1>
        <p className="text-zinc-500 max-w-sm">The store you're looking for doesn't exist or has been removed.</p>
        <Link href="/" className="mt-8 text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors">
          Return to platform
        </Link>
      </div>
    );
  }

  const primaryColor = store.primaryColor || '#ffffff';
  const bgColor = store.backgroundColor || '#050505';
  const textColor = '#ffffff';
  const buttonColor = store.buttonColor || primaryColor;

  return (
    <div className="min-h-screen font-sans selection:bg-white/10" style={{ backgroundColor: bgColor, color: textColor, fontFamily: store.fontFamily || 'Outfit' }}>
      <Toaster position="top-center" />
      
      {/* ── Editorial Header ── */}
      <header className="sticky top-0 z-40 w-full glass border-b border-white/5 py-4 px-6 md:px-12 flex items-center justify-between backdrop-blur-3xl">
        <div className="flex items-center gap-4">
           {store.logo && (
             <img src={store.logo} alt={store.name} className="w-10 h-10 md:w-12 md:h-12 rounded-2xl object-cover shadow-xl border border-white/10" />
           )}
           <div className="flex flex-col">
              <h1 className="text-lg md:text-xl font-black tracking-tighter leading-none">{store.name}</h1>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 mt-1">Official Store</p>
           </div>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
           <button className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center hover:bg-white/5 transition-colors">
              <Share2 size={18} />
           </button>
           <button className="relative w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center hover:bg-white/5 transition-colors">
              <ShoppingBag size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500" />
           </button>
        </div>
      </header>

      {/* ── Cinematic Hero ── */}
      <section className="relative w-full aspect-[4/3] md:aspect-[21/9] overflow-hidden flex items-center justify-center">
         {store.banner ? (
           <img src={store.banner} className="absolute inset-0 w-full h-full object-cover" />
         ) : (
           <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a1a] to-[#050505]" />
         )}
         <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-transparent" />
         <div className="relative text-center px-6 mt-20">
            <h2 className="text-4xl md:text-7xl font-black tracking-tight mb-4 drop-shadow-2xl">{store.name}</h2>
            <p className="text-sm md:text-lg font-medium opacity-60 max-w-2xl mx-auto drop-shadow-md">{store.description || 'Welcome to our premium storefront'}</p>
         </div>
      </section>

      {/* ── Product Collection ── */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-20 md:py-32">
        <div className="flex items-end justify-between mb-12 md:mb-20">
           <div>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30 mb-4">The Collection</p>
              <h2 className="text-3xl md:text-5xl font-black tracking-tighter">Featured Artifacts</h2>
           </div>
           <div className="hidden md:flex gap-4">
              <div className="px-6 py-3 rounded-full glass border border-white/10 text-xs font-black uppercase tracking-widest cursor-pointer hover:bg-white/5">Newest</div>
              <div className="px-6 py-3 rounded-full glass border border-white/10 text-xs font-black uppercase tracking-widest cursor-pointer hover:bg-white/5">Trending</div>
           </div>
        </div>

        {products.length === 0 ? (
          <div className="py-20 text-center opacity-20">
            <ShoppingBag size={48} className="mx-auto mb-4" />
            <p className="text-xs font-black uppercase tracking-widest">Collection currently empty</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-10">
            {products.map((product) => (
              <div
                key={product.id}
                onClick={() => { setSelectedProduct(product); setSelectedImageIndex(0); }}
                className="group cursor-pointer"
              >
                <div className="relative aspect-[3/4] rounded-[2rem] overflow-hidden mb-6 border border-white/5 shadow-2xl bg-zinc-900/50">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag size={24} className="text-white/10" />
                    </div>
                  )}
                  
                  {/* Hover Quick View Overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                     <div className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center scale-75 group-hover:scale-100 transition-transform duration-500 shadow-2xl">
                        <ArrowRight size={20} />
                     </div>
                  </div>

                  {product.discountPrice > 0 && product.discountPrice < product.price && (
                    <div className="absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-black text-white bg-red-600 shadow-xl">
                      -{Math.round((1 - product.discountPrice / product.price) * 100)}%
                    </div>
                  )}
                </div>
                <div className="px-2">
                  <div className="flex items-start justify-between gap-4">
                     <div className="min-w-0">
                        <h3 className="font-bold text-base mb-1 truncate group-hover:text-white/80 transition-colors">{product.name}</h3>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-30">Category • Stock</p>
                     </div>
                     <div className="text-right">
                        <p className="font-black text-lg" style={{ color: primaryColor }}>
                          ₹{product.discountPrice || product.price}
                        </p>
                        {product.discountPrice > 0 && product.discountPrice < product.price && (
                          <p className="text-xs line-through opacity-30 font-bold">₹{product.price}</p>
                        )}
                     </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Features Section ── */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-20 border-y border-white/5">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
               { icon: Truck, title: 'Express Delivery', desc: 'Ships within 24-48 hours globally' },
               { icon: ShieldCheck, title: 'Secure Checkout', desc: 'Fully encrypted payment gateway' },
               { icon: RotateCcw, title: 'Easy Returns', desc: '14-day hassle free return policy' },
            ].map((feature, i) => (
               <div key={i} className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
                     <feature.icon size={24} className="text-white/40" />
                  </div>
                  <h3 className="text-lg font-black mb-2">{feature.title}</h3>
                  <p className="text-sm font-medium opacity-40 leading-relaxed max-w-[200px]">{feature.desc}</p>
               </div>
            ))}
         </div>
      </section>

      {/* ── Premium Footer ── */}
      <footer className="max-w-7xl mx-auto px-6 md:px-12 py-20">
         <div className="glass-card p-12 md:p-20 text-center relative overflow-hidden rounded-[3rem]">
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent pointer-events-none" />
            <div className="relative z-10">
               <div className="flex items-center justify-center gap-3 mb-10">
                  <Image src="/instantstore logo.png" alt="" width={32} height={32} className="opacity-80" />
                  <span className="text-xl font-black tracking-tighter text-white">INSTANT STORE</span>
               </div>
               
               <div className="flex flex-wrap justify-center gap-12 mb-16">
                  {store.whatsapp && (
                    <div className="flex flex-col items-center gap-2 group cursor-pointer">
                       <Phone size={20} className="opacity-40 group-hover:opacity-100 group-hover:text-green-500 transition-all" />
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-20 group-hover:opacity-60 transition-opacity">WhatsApp</span>
                    </div>
                  )}
                  {store.email && (
                    <div className="flex flex-col items-center gap-2 group cursor-pointer">
                       <Mail size={20} className="opacity-40 group-hover:opacity-100 group-hover:text-blue-500 transition-all" />
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-20 group-hover:opacity-60 transition-opacity">Support</span>
                    </div>
                  )}
                  {store.address && (
                    <div className="flex flex-col items-center gap-2 group cursor-pointer">
                       <MapPin size={20} className="opacity-40 group-hover:opacity-100 group-hover:text-red-500 transition-all" />
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-20 group-hover:opacity-60 transition-opacity">Location</span>
                    </div>
                  )}
               </div>

               <p className="text-[10px] font-bold opacity-30 leading-loose">
                  All rights reserved • {store.name} © {new Date().getFullYear()} <br />
                  <span className="opacity-40 uppercase tracking-[0.2em] mt-4 block">Powered by the Instant Store Elite Infrastructure</span>
               </p>
            </div>
         </div>
      </footer>

      {/* ── WhatsApp Floating Action ── */}
      {store.showWhatsappButton && store.whatsapp && (
        <a
          href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
          target="_blank"
          className="fixed bottom-8 right-8 w-16 h-16 md:w-20 md:h-20 rounded-full bg-[#25D366] flex items-center justify-center shadow-2xl z-40 hover:scale-110 active:scale-95 transition-all duration-300 group"
        >
          <div className="absolute inset-0 rounded-full animate-ping bg-[#25D366] opacity-20" />
          <MessageCircle size={32} className="text-white group-hover:rotate-12 transition-transform" />
        </a>
      )}

      {/* ── Editorial Product Detail Modal ── */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md animate-in fade-in duration-500" onClick={() => setSelectedProduct(null)} />
          <div
            className="relative w-full max-w-5xl max-h-[95vh] overflow-hidden bg-[#050505] rounded-t-[3rem] sm:rounded-[3rem] shadow-2xl border-t border-white/10 animate-in slide-in-from-bottom-10 duration-700 flex flex-col md:flex-row"
            style={{ backgroundColor: bgColor }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Gallery Section */}
            <div className="relative w-full md:w-[55%] aspect-square md:aspect-auto overflow-hidden bg-zinc-900">
              {selectedProduct.images?.length > 0 ? (
                <img
                  src={selectedProduct.images[selectedImageIndex]}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag size={64} className="text-white/5" />
                </div>
              )}
              
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-6 right-6 w-12 h-12 rounded-full glass border border-white/10 flex items-center justify-center text-white z-20 hover:bg-black/50 transition-all md:hidden"
              >
                <X size={20} />
              </button>

              {selectedProduct.images?.length > 1 && (
                <>
                  <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-6 pointer-events-none">
                    <button
                      onClick={() => setSelectedImageIndex(i => Math.max(0, i - 1))}
                      className="w-12 h-12 rounded-full glass border border-white/10 flex items-center justify-center text-white pointer-events-auto hover:bg-black/40 transition-all"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      onClick={() => setSelectedImageIndex(i => Math.min(selectedProduct.images.length - 1, i + 1))}
                      className="w-12 h-12 rounded-full glass border border-white/10 flex items-center justify-center text-white pointer-events-auto hover:bg-black/40 transition-all"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                  <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 p-2.5 rounded-full glass border border-white/10">
                    {selectedProduct.images.map((_, i) => (
                      <div
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full transition-all duration-500 cursor-pointer ${i === selectedImageIndex ? 'w-8 bg-white' : 'bg-white/30'}`}
                        onClick={() => setSelectedImageIndex(i)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Information Section */}
            <div className="w-full md:w-[45%] p-8 md:p-16 overflow-y-auto no-scrollbar relative">
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-12 right-12 hidden md:flex w-10 h-10 rounded-full border border-white/5 hover:bg-white/5 transition-colors items-center justify-center opacity-40 hover:opacity-100"
              >
                <X size={20} />
              </button>

              <div className="flex flex-col gap-4 mb-10">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30">Limited Edition</p>
                <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-none">{selectedProduct.name}</h2>
                <div className="flex items-center gap-6 mt-4">
                  <span className="text-4xl font-black" style={{ color: primaryColor }}>
                    ₹{selectedProduct.discountPrice || selectedProduct.price}
                  </span>
                  {selectedProduct.discountPrice > 0 && selectedProduct.discountPrice < selectedProduct.price && (
                    <div className="flex items-center gap-4">
                      <span className="text-2xl line-through opacity-20">₹{selectedProduct.price}</span>
                      <span className="px-4 py-1.5 rounded-full text-[10px] font-black text-white bg-red-600 uppercase tracking-[0.2em]">
                        -{Math.round((1 - selectedProduct.discountPrice / selectedProduct.price) * 100)}% Off
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {selectedProduct.description && (
                <div className="mb-12">
                   <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30 mb-6">The Narrative</p>
                   <p className="text-base font-medium leading-relaxed opacity-60">
                    {selectedProduct.description}
                   </p>
                </div>
              )}

              {/* Attributes */}
              <div className="space-y-12 mb-16">
                  {selectedProduct.colors?.length > 0 && (
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30 mb-6">Available Palette</p>
                      <div className="flex flex-wrap gap-4">
                        {selectedProduct.colors.map((color, i) => (
                          <div key={i} className="w-10 h-10 rounded-2xl border border-white/10 p-1 bg-white/5">
                             <div className="w-full h-full rounded-xl shadow-inner" style={{ backgroundColor: color }} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedProduct.sizes?.length > 0 && (
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30 mb-6">Size Selection</p>
                      <div className="flex flex-wrap gap-3">
                        {selectedProduct.sizes.map((size, i) => (
                          <div
                            key={i}
                            className="px-6 py-3 rounded-2xl text-xs font-black border border-white/10 glass hover:bg-white/5 transition-all cursor-pointer"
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
                  className="w-full py-6 rounded-3xl font-black text-white flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl shadow-green-500/10 text-sm uppercase tracking-widest"
                  style={{ backgroundColor: '#25D366' }}
                >
                  <MessageCircle size={22} />
                  Secure via WhatsApp
                </button>
                {ownerPlan === 'pro' && (
                  <button
                    onClick={() => handleBuyNow(selectedProduct)}
                    className="w-full py-6 rounded-3xl font-black text-white flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl text-sm uppercase tracking-widest"
                    style={{ backgroundColor: buttonColor, boxShadow: `0 20px 40px ${buttonColor}20` }}
                  >
                    <ShoppingBag size={22} />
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
        <div className="fixed inset-0 z-[60] flex items-end justify-center">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-xl animate-in fade-in duration-500" onClick={() => setShowCheckout(false)} />
          <div
            className="relative w-full max-w-xl bg-[#050505] rounded-t-[3.5rem] p-8 md:p-12 pb-16 shadow-2xl border-t border-white/10 animate-in slide-in-from-bottom-full duration-700"
            style={{ backgroundColor: bgColor }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-12">
               <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30 mb-2">Finalization</p>
                  <h2 className="text-3xl font-black tracking-tighter">Checkout Flow</h2>
               </div>
               <button onClick={() => setShowCheckout(false)} className="w-12 h-12 rounded-full glass border border-white/5 flex items-center justify-center opacity-40 hover:opacity-100 transition-all">
                 <X size={20} />
               </button>
            </div>

            <div className="flex items-center gap-6 p-6 rounded-[2.5rem] glass border border-white/5 mb-12">
                {checkoutProduct.images?.[0] && (
                  <img src={checkoutProduct.images[0]} alt="" className="w-24 h-24 rounded-3xl object-cover shadow-2xl border border-white/10" />
                )}
                <div className="min-w-0">
                  <p className="font-bold text-xl leading-tight mb-2 truncate">{checkoutProduct.name}</p>
                  <div className="flex items-center gap-3">
                     <p className="font-black text-2xl" style={{ color: primaryColor }}>
                       ₹{checkoutProduct.discountPrice || checkoutProduct.price}
                     </p>
                     <span className="text-[10px] font-black uppercase tracking-widest opacity-30">Tax Incl.</span>
                  </div>
                </div>
            </div>

            <div className="space-y-8">
              {checkoutStep === 1 ? (
                <div className="space-y-6 animate-in fade-in slide-in-from-right duration-700">
                  <div className="space-y-4">
                    <input
                      type="text"
                      value={checkoutForm.name}
                      onChange={(e) => setCheckoutForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Recipient Full Name"
                      className="w-full px-8 py-5 rounded-2xl glass border border-white/5 text-sm font-bold outline-none focus:border-white/20 transition-all placeholder:opacity-30"
                      style={{ color: textColor }}
                    />
                    <input
                      type="tel"
                      value={checkoutForm.phone}
                      onChange={(e) => setCheckoutForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="Primary Contact Number"
                      className="w-full px-8 py-5 rounded-2xl glass border border-white/5 text-sm font-bold outline-none focus:border-white/20 transition-all placeholder:opacity-30"
                      style={{ color: textColor }}
                    />
                    <textarea
                      value={checkoutForm.address}
                      onChange={(e) => setCheckoutForm(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="Detailed Delivery Address (incl. Pincode)"
                      rows={4}
                      className="w-full px-8 py-5 rounded-3xl glass border border-white/5 text-sm font-bold outline-none focus:border-white/20 transition-all resize-none placeholder:opacity-30"
                      style={{ color: textColor }}
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (!checkoutForm.name || !checkoutForm.phone || !checkoutForm.address) {
                        toast.error('Identity and location required');
                        return;
                      }
                      setCheckoutStep(2);
                    }}
                    className="w-full py-6 rounded-3xl font-black text-white flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl text-sm uppercase tracking-[0.2em]"
                    style={{ backgroundColor: buttonColor, boxShadow: `0 20px 50px ${buttonColor}30` }}
                  >
                    Select Payment <ArrowRight size={18} />
                  </button>
                </div>
              ) : (
                <div className="space-y-8 animate-in fade-in slide-in-from-left duration-700">
                  {store.upiId && (
                    <div className="space-y-10">
                      <div className="flex flex-col gap-6">
                         <a 
                            href={`upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${checkoutProduct.discountPrice || checkoutProduct.price}&cu=INR`}
                            className="md:hidden w-full py-6 rounded-3xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center gap-4 shadow-2xl active:scale-95 transition-all uppercase tracking-widest"
                         >
                            <CreditCard size={22} />
                            Launch UPI Application
                         </a>
                         
                         <div className="relative group mx-auto">
                            <div className="absolute -inset-4 bg-white/5 rounded-[3rem] blur-2xl group-hover:bg-white/10 transition-all" />
                            <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-[2.5rem] bg-white p-6 shadow-2xl">
                              <img
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${checkoutProduct.discountPrice || checkoutProduct.price}`}
                                alt="UPI QR"
                                className="w-full h-full"
                              />
                            </div>
                         </div>
                         <p className="text-[10px] font-black text-center uppercase tracking-[0.3em] opacity-30">Scan for instantaneous transfer</p>
                      </div>
                      
                      <div className="p-6 rounded-3xl bg-white/5 border border-white/5 text-center">
                         <p className="text-xs font-bold opacity-60 leading-relaxed">Please ensure the transaction is completed before clicking the confirmation button below.</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-4">
                    <button
                      onClick={handleCheckout}
                      className="w-full py-6 rounded-3xl font-black text-white flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl text-sm uppercase tracking-[0.2em]"
                      style={{ backgroundColor: buttonColor, boxShadow: `0 20px 50px ${buttonColor}30` }}
                      disabled={submitting}
                    >
                      {submitting ? <Loader2 size={24} className="animate-spin" /> : <>Finalize Order <ShoppingBag size={18} /></>}
                    </button>
                    <button onClick={() => setCheckoutStep(1)} className="text-[10px] font-black uppercase tracking-widest opacity-30 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                       <ChevronLeft size={12} /> Modify Details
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
