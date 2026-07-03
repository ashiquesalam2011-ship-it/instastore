'use client';

import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { getStoreBySlug, getProducts, StoreData, ProductData, createOrder } from '@/lib/store-operations';
import {
  ShoppingBag, MessageCircle, X, ChevronLeft, Mail, MapPin, Share2, Loader2, Sparkles, ShoppingCart,
  ArrowRight, ShieldCheck, Truck, RotateCcw, Menu
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// Optimized contrast helper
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
  const [isNavScrolled, setIsNavScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const storeSchema = useMemo(() => {
    if (!store) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'OnlineStore',
      '@id': `https://instant-store.in/customerstore/${slug}`,
      'name': store.name,
      'description': store.description || store.tagline || `${store.name} online shop`,
      'url': `https://instant-store.in/customerstore/${slug}`,
      ...(store.logo ? { 'logo': store.logo } : {}),
      ...(store.banner || store.logo ? { 'image': store.banner || store.logo } : {}),
      ...(store.whatsapp ? { 'telephone': store.whatsapp } : {}),
      ...(store.email ? { 'email': store.email } : {}),
      ...(store.address ? {
        'address': {
          '@type': 'PostalAddress',
          'streetAddress': store.address,
        }
      } : {}),
    };
  }, [store, slug]);

  const productsSchema = useMemo(() => {
    if (!products || products.length === 0) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      'itemListElement': products.map((product, idx) => ({
        '@type': 'ListItem',
        'position': idx + 1,
        'item': {
          '@type': 'Product',
          'name': product.name,
          'description': product.description || product.name,
          'image': product.images?.[0] || undefined,
          'offers': {
            '@type': 'Offer',
            'price': product.discountPrice || product.price,
            'priceCurrency': 'INR',
            'availability': product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
          }
        }
      }))
    };
  }, [products]);

  useEffect(() => {
    const handleScroll = () => setIsNavScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
            console.error('Plan fetch error', e);
          }
        }
      } catch {
        // Fail gracefully
      }
      setLoading(false);
    };
    fetchStore();
  }, [slug]);

  const handleWhatsAppBuy = (product: ProductData) => {
    if (!store?.whatsapp) {
      toast.error('WhatsApp not configured');
      return;
    }
    const price = product.discountPrice || product.price;
    const message = encodeURIComponent(
      `Hi! I'm interested in buying *${product.name}* (₹${price}) from ${store.name}.`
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
      toast.error('All fields are required');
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
      setCheckoutStep(1);
    } catch {
      toast.error('Order processing failed');
    }
    setSubmitting(false);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: store?.name || 'My Store',
          text: store?.description || 'Check out my store!',
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Share error', err);
    }
  };

  const primaryColor = store?.primaryColor || '#3b82f6';
  const secondaryColor = store?.secondaryColor || '#60a5fa';
  const bgColor = store?.backgroundColor || '#050505';
  const textColor = useMemo(() => getContrastColor(bgColor), [bgColor]);
  const buttonColor = store?.buttonColor || primaryColor;
  const buttonTextColor = useMemo(() => getContrastColor(buttonColor), [buttonColor]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
           <div className="w-16 h-16 border-2 border-white/5 border-t-white rounded-full animate-spin" />
           <p className="text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">Loading Store</p>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-center p-12">
        <div className="w-24 h-24 rounded-[2rem] glass border border-white/10 flex items-center justify-center mb-10">
           <X size={40} className="text-zinc-800" />
        </div>
        <h1 className="text-4xl font-black text-white mb-4 tracking-tighter">Store Not Found</h1>
        <p className="text-zinc-500 max-w-sm font-medium leading-relaxed">This store does not exist or has been removed.</p>
        <Link href="/" className="mt-12 px-10 py-5 rounded-2xl bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] hover:scale-105 transition-all">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen selection:bg-white/20 transition-colors duration-1000 scroll-smooth" 
      style={{ 
        backgroundColor: bgColor, 
        color: textColor, 
        fontFamily: store.fontFamily || 'Outfit' 
      }}
    >
      <Toaster position="top-center" />
      {storeSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }}
        />
      )}
      {productsSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productsSchema) }}
        />
      )}
      
      {/* ── Floating Navigation ── */}
      <nav className={`fixed top-0 z-[100] w-full px-4 py-4 md:px-12 md:py-8 transition-all duration-700 ${isNavScrolled ? 'translate-y-0' : 'translate-y-2'}`}>
        <div className={`max-w-7xl mx-auto flex items-center justify-between px-6 py-4 rounded-[2rem] transition-all duration-700 ${isNavScrolled ? 'glass border border-white/10 shadow-2xl backdrop-blur-3xl' : 'bg-transparent'}`}>
          <div className="flex items-center gap-4 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
             <div className="relative w-10 h-10 md:w-12 md:h-12 overflow-hidden rounded-xl bg-white/5 border border-white/10">
                {store.logo ? (
                  <img src={store.logo} alt={store.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={18} /></div>
                )}
             </div>
             <div className="flex flex-col">
                <h1 className="text-sm md:text-lg font-black tracking-tighter leading-none uppercase">{store.name}</h1>
                <p className="text-[8px] font-black uppercase tracking-[0.3em] opacity-40 mt-1.5">Official Store</p>
             </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
             <button 
                onClick={handleShare}
                className="w-10 h-10 md:w-14 md:h-14 rounded-2xl glass border border-white/5 flex items-center justify-center hover:bg-white/10 transition-all active:scale-90"
             >
                <Share2 size={18} />
             </button>
             <button 
                onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-10 h-10 md:w-14 md:h-14 rounded-2xl glass border border-white/5 flex items-center justify-center hover:bg-white/10 transition-all active:scale-90"
             >
                <ShoppingCart size={20} />
             </button>
             <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="md:hidden w-10 h-10 rounded-2xl glass border border-white/5 flex items-center justify-center"
             >
                <Menu size={20} />
             </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative min-h-screen w-full overflow-hidden flex items-center justify-center pt-20">
         {store.banner ? (
           <div className="absolute inset-0">
              <img src={store.banner} alt={`${store.name} storefront banner`} className="w-full h-full object-cover scale-105 animate-slow-zoom brightness-[0.7]" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${bgColor}00, ${bgColor}99, ${bgColor})` }} />
           </div>
         ) : (
           <div className="absolute inset-0">
              <div className="w-full h-full opacity-30" style={{ 
                background: `radial-gradient(circle at 10% 10%, ${primaryColor}60 0%, transparent 40%), radial-gradient(circle at 90% 90%, ${secondaryColor}60 0%, transparent 40%)` 
              }} />
              <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:40px_40px]" />
           </div>
         )}
         
         <div className="relative text-center px-6 max-w-6xl">
            <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full glass border border-white/10 mb-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
               <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: secondaryColor }} />
               <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">New Collection • {new Date().getFullYear()}</p>
            </div>
            
            <h2 className="text-5xl md:text-[9rem] lg:text-[12rem] font-black tracking-tighter mb-10 leading-[0.8] animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
               {store.name.split(' ').map((word, i) => (
                 <span key={i} className="block first:text-gradient" style={{ '--primary-accent': primaryColor } as any}>{word}</span>
               ))}
            </h2>
            
            <p className="text-sm md:text-2xl font-medium opacity-60 max-w-2xl mx-auto leading-relaxed mb-16 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
               {store.description || 'Welcome to our official store. Browse our premium collection and shop now.'}
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-16 duration-1000 delay-700">
               <button 
                  onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}
                  className="w-full sm:w-auto px-12 py-6 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-4 group"
                  style={{ backgroundColor: buttonColor, color: buttonTextColor, boxShadow: `0 30px 60px ${buttonColor}40` }}
               >
                  Shop Now <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
               </button>
               <button 
                  onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}
                  className="w-full sm:w-auto px-12 py-6 rounded-[2rem] glass border border-white/10 font-black text-[10px] uppercase tracking-[0.3em] transition-all hover:bg-white/10"
               >
                  Our Products
               </button>
            </div>
         </div>
      </section>

      {/* ── Products ── */}
      <section id="collection" className="max-w-7xl mx-auto px-6 md:px-12 py-40">
        <div className="flex flex-col md:flex-row items-end justify-between mb-32 gap-12">
           <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-8">
                 <div className="h-[1px] w-12 bg-white/20" />
                 <p className="text-[10px] font-black uppercase tracking-[0.5em] opacity-40">Our Products</p>
              </div>
              <h2 className="text-5xl md:text-8xl font-black tracking-tighter leading-tight mb-10">Premium <br /> Quality</h2>
              <p className="text-base md:text-xl opacity-40 font-medium leading-relaxed max-w-xl">Every product is a testament to our commitment to quality, style, and great service.</p>
           </div>
           <div className="flex items-center gap-6">
              <div className="text-right hidden md:block">
                 <p className="text-3xl font-black tracking-tight">{products.length}</p>
                 <p className="text-[8px] font-black uppercase tracking-widest opacity-20">Total Items</p>
              </div>
              <div className="w-16 h-16 rounded-3xl glass border border-white/10 flex items-center justify-center animate-bounce duration-[3000ms]">
                 <Sparkles size={24} className="opacity-40" />
              </div>
           </div>
        </div>

        {products.length === 0 ? (
          <div className="py-40 text-center">
            <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-10">
               <ShoppingBag size={32} className="opacity-10" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.5em] opacity-20">No products available yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-24">
            {products.map((product) => (
              <div
                key={product.id}
                onClick={() => { setSelectedProduct(product); setSelectedImageIndex(0); }}
                className="group cursor-pointer"
              >
                <div className="relative aspect-[3/4] rounded-[2rem] md:rounded-[3rem] overflow-hidden mb-4 md:mb-12 bg-zinc-950 shadow-2xl transition-all duration-1000 group-hover:shadow-[0_60px_100px_-20px_rgba(0,0,0,0.8)]">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110 group-hover:rotate-1" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={48} className="text-white/5" /></div>
                  )}
                  
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-700 flex items-center justify-center">
                     <div className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center scale-75 group-hover:scale-100 transition-transform duration-700 delay-100">
                        <ArrowRight size={24} />
                     </div>
                  </div>

                  {product.discountPrice > 0 && product.discountPrice < product.price && (
                    <div className="absolute top-4 right-4 md:top-10 md:right-10 px-3 py-1.5 md:px-6 md:py-2.5 rounded-full text-[7px] md:text-[9px] font-black text-white bg-red-600 shadow-2xl z-10 uppercase tracking-widest">
                      {Math.round((1 - product.discountPrice / product.price) * 100)}% Off
                    </div>
                  )}
                </div>
                
                <div className="px-4">
                   <div className="flex flex-col md:flex-row md:items-start justify-between mb-4">
                      <div>
                         <h3 className="text-sm md:text-2xl font-black tracking-tight mb-1 md:mb-2 uppercase truncate">{product.name}</h3>
                         <p className="hidden md:block text-[9px] font-black uppercase tracking-[0.3em] opacity-30">View Details</p>
                      </div>
                      <div className="flex items-baseline gap-2 md:block md:text-right">
                         <p className="text-base md:text-2xl font-black mb-1" style={{ color: primaryColor }}>
                           ₹{product.discountPrice || product.price}
                         </p>
                         {product.discountPrice > 0 && (
                           <p className="text-[10px] md:text-xs line-through opacity-20 font-bold">₹{product.price}</p>
                         )}
                      </div>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Features ── */}
      <section className="relative py-40 border-y border-white/5 bg-white/[0.01]">
         <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-24">
            {[
               { icon: Truck, title: 'Fast Delivery', desc: 'Complimentary shipping on all premium acquisitions.' },
               { icon: ShieldCheck, title: 'Secure Payments', desc: 'Multi-layer encryption safeguarding every transaction.' },
               { icon: RotateCcw, title: 'Easy Returns', desc: 'A simple return policy for total peace of mind.' },
            ].map((feature, i) => (
               <div key={i} className="flex flex-col gap-10 group">
                  <div className="w-24 h-24 rounded-[2.5rem] glass border border-white/5 flex items-center justify-center transition-all group-hover:bg-white/10">
                     <feature.icon size={32} className="opacity-30 group-hover:opacity-100 transition-all duration-700" />
                  </div>
                  <div>
                     <h3 className="text-2xl font-black mb-6 tracking-tight uppercase">{feature.title}</h3>
                     <p className="text-sm md:text-base font-medium opacity-40 leading-relaxed">{feature.desc}</p>
                  </div>
               </div>
            ))}
         </div>
      </section>

      {/* ── Footer ── */}
      <footer className="max-w-7xl mx-auto px-6 md:px-12 py-40">
         <div className="relative p-16 md:p-32 overflow-hidden rounded-[4rem] glass border border-white/5 flex flex-col items-center text-center">
            <div className="absolute inset-0 opacity-10" style={{ 
               background: `radial-gradient(circle at center, ${primaryColor}20, transparent 70%)` 
            }} />
            
            <div className="relative z-10 w-full">
               <div className="flex items-center justify-center gap-4 mb-20">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center"><ShoppingBag size={24} /></div>
                  <span className="text-2xl font-black tracking-tighter uppercase">{store.name}</span>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-16 mb-32">
                  {[
                    { icon: MessageCircle, label: 'WhatsApp', val: store.whatsapp, link: `https://wa.me/${store.whatsapp?.replace(/[^0-9]/g, '')}` },
                    { icon: Mail, label: 'Email', val: store.email, link: `mailto:${store.email}` },
                    { icon: MapPin, label: 'Store Location', val: store.address || 'Global Operations' },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col items-center gap-6 group cursor-pointer" onClick={() => item.link && window.open(item.link, '_blank')}>
                       <div className="w-20 h-20 rounded-full glass border border-white/5 flex items-center justify-center group-hover:scale-110 transition-all duration-700">
                          <item.icon size={24} className="opacity-40 group-hover:opacity-100" />
                       </div>
                       <div className="flex flex-col gap-2">
                          <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-30">{item.label}</span>
                          <span className="text-sm font-bold truncate max-w-[200px]">{item.val || 'N/A'}</span>
                       </div>
                    </div>
                  ))}
               </div>

               <div className="pt-24 border-t border-white/5">
                  <p className="text-[10px] font-black opacity-20 uppercase tracking-[0.5em] leading-loose">
                     © {new Date().getFullYear()} {store.name} <br />
                     <span className="mt-6 block opacity-10">Architected by Instant Store Systems</span>
                  </p>
               </div>
            </div>
         </div>
      </footer>

      {/* ── WhatsApp CTA ── */}
      {store.showWhatsappButton && store.whatsapp && (
        <a
          href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
          target="_blank"
          className="fixed bottom-10 right-10 w-16 h-16 md:w-24 md:h-24 rounded-full bg-[#25D366] flex items-center justify-center shadow-2xl z-[150] hover:scale-110 active:scale-95 transition-all duration-700 group"
        >
          <div className="absolute inset-0 rounded-full animate-ping bg-[#25D366] opacity-20" />
          <MessageCircle size={32} className="text-white group-hover:rotate-12 transition-transform duration-500" />
        </a>
      )}

      {/* ── Product Detail Modal ── */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-6 lg:p-20 overflow-hidden">
          <div className="absolute inset-0 bg-black/98 backdrop-blur-3xl animate-in fade-in duration-1000" onClick={() => setSelectedProduct(null)} />
          <div
            className="relative w-full max-w-[100rem] h-full sm:h-auto max-h-[95vh] overflow-hidden rounded-t-[4rem] sm:rounded-[5rem] shadow-2xl border border-white/10 animate-in slide-in-from-bottom-20 duration-1000 flex flex-col lg:flex-row"
            style={{ backgroundColor: bgColor }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setSelectedProduct(null)} className="absolute top-10 right-10 hidden lg:flex w-20 h-20 rounded-full glass border border-white/10 hover:bg-white/10 transition-all items-center justify-center z-50 group">
               <X size={28} className="group-hover:rotate-90 transition-transform duration-500" />
            </button>

            <div className="flex flex-col lg:flex-row h-full">
               <div className="relative w-full lg:w-[65%] h-[40vh] lg:h-[80vh] overflow-hidden bg-black">
                  {selectedProduct.images?.[0] ? (
                    <img src={selectedProduct.images[selectedImageIndex]} alt={selectedProduct.name} className="w-full h-full object-cover animate-in fade-in zoom-in-105 duration-[2s]" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={80} className="opacity-5" /></div>
                  )}
                  
                  <button onClick={() => setSelectedProduct(null)} className="absolute top-8 right-8 w-12 h-12 rounded-2xl glass border border-white/10 flex lg:hidden items-center justify-center z-50"><X size={20} /></button>

                  {selectedProduct.images?.length > 1 && (
                    <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-4 p-4 rounded-full glass border border-white/10 backdrop-blur-3xl">
                       {selectedProduct.images.map((_, i) => (
                         <div key={i} className={`w-2 h-2 rounded-full transition-all duration-1000 cursor-pointer ${i === selectedImageIndex ? 'w-12 bg-white' : 'bg-white/20'}`} onClick={() => setSelectedImageIndex(i)} />
                       ))}
                    </div>
                  )}
               </div>

               <div className="w-full lg:w-[35%] p-10 lg:p-24 overflow-y-auto no-scrollbar flex flex-col justify-center">
                  <div className="mb-16">
                     <div className="flex items-center gap-3 mb-8">
                        <div className="h-[1px] w-8 bg-white/20" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Product Info</span>
                     </div>
                     <h2 className="text-5xl lg:text-8xl font-black tracking-tighter leading-none mb-10 uppercase">{selectedProduct.name}</h2>
                     <div className="flex items-baseline gap-8">
                        <span className="text-5xl font-black" style={{ color: primaryColor }}>₹{selectedProduct.discountPrice || selectedProduct.price}</span>
                        {selectedProduct.discountPrice > 0 && <span className="text-2xl line-through opacity-20 font-bold">₹{selectedProduct.price}</span>}
                     </div>
                  </div>

                  {selectedProduct.description && (
                    <div className="mb-16">
                       <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-20 mb-6">Product Description</p>
                       <p className="text-lg lg:text-xl font-medium leading-relaxed opacity-60 italic">{selectedProduct.description}</p>
                    </div>
                  )}

                  <div className="flex flex-col gap-4 mt-auto">
                     <button onClick={() => handleWhatsAppBuy(selectedProduct)} className="w-full py-8 rounded-[2.5rem] bg-[#25D366] text-white font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4 hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-[#25D366]/20">
                        <MessageCircle size={20} /> Order via WhatsApp
                     </button>
                     {ownerPlan === 'pro' && (
                       <button onClick={() => handleBuyNow(selectedProduct)} className="w-full py-8 rounded-[2.5rem] font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-4 hover:scale-[1.02] active:scale-95 transition-all shadow-2xl" style={{ backgroundColor: buttonColor, color: buttonTextColor, boxShadow: `0 30px 60px ${buttonColor}30` }}>
                          <ShoppingCart size={20} /> Purchase Directly
                       </button>
                     )}
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Checkout Modal ── */}
      {showCheckout && checkoutProduct && (
        <div className="fixed inset-0 z-[300] flex items-end justify-center">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-3xl animate-in fade-in duration-1000" onClick={() => setShowCheckout(false)} />
          <div
            className="relative w-full max-w-2xl bg-zinc-950 rounded-t-[4rem] p-12 md:p-20 shadow-2xl border-t border-white/10 animate-in slide-in-from-bottom-full duration-1000"
            style={{ backgroundColor: bgColor }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-20">
               <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase">Checkout</h2>
               <button onClick={() => setShowCheckout(false)} className="w-16 h-16 rounded-full glass border border-white/10 flex items-center justify-center opacity-40 hover:opacity-100 transition-all"><X size={24} /></button>
            </div>

            {checkoutStep === 1 ? (
              <div className="space-y-12 animate-in fade-in slide-in-from-right duration-700">
                <div className="flex items-center gap-8 p-8 rounded-[3rem] glass border border-white/5">
                   <img src={checkoutProduct.images?.[0]} alt={checkoutProduct.name} className="w-24 h-24 rounded-[1.5rem] object-cover border border-white/10" />
                   <div>
                      <p className="font-black text-xl mb-2 uppercase">{checkoutProduct.name}</p>
                      <p className="text-3xl font-black" style={{ color: primaryColor }}>₹{checkoutProduct.discountPrice || checkoutProduct.price}</p>
                   </div>
                </div>
                
                <div className="space-y-4">
                  <input type="text" value={checkoutForm.name} onChange={(e) => setCheckoutForm(p => ({ ...p, name: e.target.value }))} placeholder="Full Name" className="w-full px-10 py-7 rounded-[2.5rem] glass border border-white/10 text-base font-bold outline-none focus:border-white/30 transition-all placeholder:opacity-20" style={{ color: textColor }} />
                  <input type="tel" value={checkoutForm.phone} onChange={(e) => setCheckoutForm(p => ({ ...p, phone: e.target.value }))} placeholder="Phone Number" className="w-full px-10 py-7 rounded-[2.5rem] glass border border-white/10 text-base font-bold outline-none focus:border-white/30 transition-all placeholder:opacity-20" style={{ color: textColor }} />
                  <textarea value={checkoutForm.address} onChange={(e) => setCheckoutForm(p => ({ ...p, address: e.target.value }))} placeholder="Delivery Address" rows={3} className="w-full px-10 py-8 rounded-[3rem] glass border border-white/10 text-base font-bold outline-none focus:border-white/30 transition-all resize-none placeholder:opacity-20" style={{ color: textColor }} />
                </div>
                
                <button onClick={() => setCheckoutStep(2)} className="w-full py-8 rounded-[2.5rem] font-black text-white flex items-center justify-center gap-4 transition-all hover:scale-[1.02] shadow-2xl text-[10px] uppercase tracking-[0.3em]" style={{ backgroundColor: buttonColor, color: buttonTextColor, boxShadow: `0 30px 60px ${buttonColor}40` }}>
                  Next Step <ArrowRight size={20} />
                </button>
              </div>
            ) : (
              <div className="space-y-16 animate-in fade-in slide-in-from-left duration-700">
                <div className="flex flex-col items-center gap-10">
                   <div className="relative w-64 h-64 rounded-[4rem] bg-white p-10 shadow-2xl">
                      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${checkoutProduct.discountPrice || checkoutProduct.price}`} alt="UPI" className="w-full h-full" />
                   </div>
                   <p className="text-[10px] font-black opacity-20 uppercase tracking-[0.5em]">Scan to Pay</p>
                </div>
                
                <div className="space-y-6">
                   <button onClick={handleCheckout} className="w-full py-8 rounded-[2.5rem] font-black text-white flex items-center justify-center gap-4 transition-all hover:scale-[1.02] shadow-2xl text-[10px] uppercase tracking-[0.3em]" style={{ backgroundColor: buttonColor, color: buttonTextColor }} disabled={submitting}>
                     {submitting ? <Loader2 className="animate-spin" /> : <>Order Now <ShieldCheck size={20} /></>}
                   </button>
                   <button onClick={() => setCheckoutStep(1)} className="w-full text-[10px] font-black uppercase tracking-[0.4em] opacity-20 hover:opacity-100 flex items-center justify-center gap-3"><ChevronLeft size={16} /> Back to Details</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Mobile Menu ── */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[500] bg-black/95 backdrop-blur-3xl animate-in fade-in duration-500 flex flex-col p-12">
           <div className="flex items-center justify-between mb-24">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center"><ShoppingBag size={24} /></div>
                 <span className="font-black uppercase tracking-tighter">{store.name}</span>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="w-12 h-12 rounded-full glass border border-white/10 flex items-center justify-center"><X size={20} /></button>
           </div>
           
           <div className="flex flex-col gap-12">
              <button 
                onClick={() => { setIsMobileMenuOpen(false); document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }); }}
                className="text-4xl font-black uppercase tracking-tighter text-left"
              >
                Our Products
              </button>
              <button 
                onClick={() => { setIsMobileMenuOpen(false); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }}
                className="text-4xl font-black uppercase tracking-tighter text-left"
              >
                Contact Us
              </button>
              <button 
                onClick={() => { setIsMobileMenuOpen(false); handleShare(); }}
                className="text-4xl font-black uppercase tracking-tighter text-left"
              >
                Share Store
              </button>
           </div>
           
           <div className="mt-auto pt-12 border-t border-white/5">
              <p className="text-[10px] font-black uppercase tracking-[0.5em] opacity-20">© {new Date().getFullYear()} {store.name}</p>
           </div>
        </div>
      )}
      
      <style jsx global>{`
        .text-gradient {
          background: linear-gradient(to bottom right, #fff, rgba(255,255,255,0.2));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        @keyframes slow-zoom {
          from { transform: scale(1); }
          to { transform: scale(1.15); }
        }
        .animate-slow-zoom {
          animation: slow-zoom 30s infinite alternate ease-in-out;
        }
        .glass {
          background: rgba(255, 255, 255, 0.02);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
