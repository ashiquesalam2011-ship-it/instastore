'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getStoreBySlug, getProducts, StoreData, ProductData, createOrder } from '@/lib/store-operations';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, ShoppingBag, ShoppingCart, Heart, Share2, MessageCircle,
  ShieldCheck, Truck, RotateCcw, Award, Check, ChevronRight, X,
  Minus, Plus, QrCode, Banknote, CheckCircle2, Loader2, Ruler, Star, Copy, ExternalLink
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';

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
  return (yiq >= 128) ? '#0F172A' : '#FDFBF7';
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawSlug = (params?.slug as string) || '';
  const slug = decodeURIComponent(rawSlug).toLowerCase().trim();
  const productId = (params?.productId as string) || '';

  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState<StoreData | null>(null);
  const [product, setProduct] = useState<ProductData | null>(null);
  const [allProducts, setAllProducts] = useState<ProductData[]>([]);
  const [ownerPlan, setOwnerPlan] = useState('none');

  // Variant & State
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showSizeChart, setShowSizeChart] = useState(false);

  // Checkout Modal State
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState({ name: '', phone: '', address: '', notes: '' });
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi'>('cod');
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');

  useEffect(() => {
    async function loadData() {
      if (!slug || !productId) return;
      setLoading(true);
      try {
        let storeData = await getStoreBySlug(slug);
        if (!storeData && rawSlug !== slug) {
          storeData = await getStoreBySlug(rawSlug);
        }

        if (storeData) {
          setStore(storeData);
          const [productsData, userDoc] = await Promise.all([
            getProducts(storeData.id),
            getDoc(doc(db, 'users', storeData.ownerId)).catch(() => null),
          ]);

          setAllProducts(productsData || []);
          const currentProd = productsData?.find(p => p.id === productId);
          if (currentProd) {
            setProduct(currentProd);
            setSelectedSize(currentProd.sizes?.[0] || '');
            setSelectedColor(currentProd.colors?.[0] || '');
            if (typeof document !== 'undefined') {
              document.title = `${currentProd.name} | ${storeData.name} — Instant Store`;
            }
          } else if (typeof document !== 'undefined') {
            document.title = `${storeData.name} — Instant Store`;
          }

          if (userDoc && userDoc.exists()) {
            setOwnerPlan(userDoc.data().plan || 'none');
          }

          // Check wishlist
          try {
            const savedWishlist = localStorage.getItem(`instastore_wishlist_${storeData.id}`);
            if (savedWishlist) {
              const ids: string[] = JSON.parse(savedWishlist);
              setIsWishlisted(ids.includes(productId));
            }
          } catch (e) {
            console.error(e);
          }
        }
      } catch (err) {
        console.error('Failed to load product page:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [slug, rawSlug, productId]);

  const getStoreHomeHref = () => {
    if (typeof window !== 'undefined') {
      const host = window.location.host.toLowerCase();
      if (host.includes(slug)) {
        return '/';
      }
    }
    return `/customerstore/${slug}`;
  };

  const getProductHref = (prodId: string) => {
    if (typeof window !== 'undefined') {
      const host = window.location.host.toLowerCase();
      if (host.includes(slug)) {
        return `/product/${prodId}`;
      }
    }
    return `/customerstore/${slug}/product/${prodId}`;
  };

  // Colors & Options
  const primaryColor = store?.primaryColor || '#1E1B4B';
  const buttonColor = store?.buttonColor || primaryColor;
  const buttonTextColor = getContrastColor(buttonColor);
  const bgColor = store?.backgroundColor || '#FDFBF7';
  const textColor = getContrastColor(bgColor);

  // STRICT CHECK: COD is ONLY enabled if the seller explicitly enabled COD
  const hasCod = store?.enableCod === true;
  // UPI capability: Pro plan with UPI ID configured
  const hasUpi = Boolean(store?.upiId && (ownerPlan === 'pro' || ownerPlan === 'growth' || store.upiId.trim().length > 0));

  const toggleWishlist = () => {
    if (!store) return;
    try {
      const saved = localStorage.getItem(`instastore_wishlist_${store.id}`);
      let ids: string[] = saved ? JSON.parse(saved) : [];
      if (ids.includes(productId)) {
        ids = ids.filter(id => id !== productId);
        setIsWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        ids.push(productId);
        setIsWishlisted(true);
        toast.success('Saved to wishlist ❤️');
      }
      localStorage.setItem(`instastore_wishlist_${store.id}`, JSON.stringify(ids));
    } catch (e) {
      console.error(e);
    }
  };

  const addToCart = () => {
    if (!store || !product) return;
    try {
      const saved = localStorage.getItem(`instastore_cart_${store.id}`);
      let cart = saved ? JSON.parse(saved) : [];
      const itemKey = `${product.id}_${selectedSize || 'none'}_${selectedColor || 'none'}`;
      const price = product.discountPrice || product.price;

      const existingIndex = cart.findIndex((i: any) => i.id === itemKey);
      if (existingIndex > -1) {
        cart[existingIndex].quantity += quantity;
      } else {
        cart.push({
          id: itemKey,
          productId: product.id,
          product,
          quantity,
          size: selectedSize || undefined,
          color: selectedColor || undefined,
          price,
        });
      }

      localStorage.setItem(`instastore_cart_${store.id}`, JSON.stringify(cart));
      toast.success(`Added ${product.name} to bag 🛍️`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product?.name || store?.name,
          text: product?.description || `Check out ${product?.name} on ${store?.name}`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Product link copied to clipboard!');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleWhatsAppBuy = () => {
    if (!store?.whatsapp || !product) {
      toast.error('WhatsApp not configured');
      return;
    }
    const price = product.discountPrice || product.price;
    const message = encodeURIComponent(
      `Hi! I want to order *${product.name}*\n` +
      `Qty: ${quantity}\n` +
      `${selectedSize ? `Size: ${selectedSize}\n` : ''}` +
      `${selectedColor ? `Color: ${selectedColor}\n` : ''}` +
      `Price: ₹${price * quantity}\n` +
      `Link: ${window.location.href}`
    );
    const cleanPhone = store.whatsapp.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  const startCheckout = () => {
    setPaymentMethod(hasCod ? 'cod' : 'upi');
    setCheckoutStep(1);
    setShowCheckout(true);
  };

  const totalAmount = useMemo(() => {
    if (!product) return 0;
    return (product.discountPrice || product.price) * quantity;
  }, [product, quantity]);

  const handlePlaceOrder = async () => {
    if (!store || !product) return;
    if (!checkoutForm.name.trim() || !checkoutForm.phone.trim() || !checkoutForm.address.trim()) {
      toast.error('Please enter name, phone, and delivery address');
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        customerName: checkoutForm.name.trim(),
        customerPhone: checkoutForm.phone.trim(),
        customerAddress: checkoutForm.address.trim(),
        productId: product.id,
        productName: `${product.name} (x${quantity}${selectedSize ? ` / ${selectedSize}` : ''}${selectedColor ? ` / ${selectedColor}` : ''})`,
        amount: totalAmount,
        paymentStatus: 'pending' as const,
        paymentMethod: paymentMethod,
        items: [{
          productId: product.id,
          productName: product.name,
          price: product.discountPrice || product.price,
          quantity,
          size: selectedSize || undefined,
          color: selectedColor || undefined,
          image: product.images?.[0] || '',
        }],
        orderStatus: 'new' as const,
      };

      const orderId = await createOrder(store.id, orderPayload);
      setPlacedOrderId(orderId);
      setCheckoutStep(3);
      toast.success(paymentMethod === 'cod' ? '🎉 COD Order placed directly!' : '🎉 Order initiated successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Order failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const sendWhatsAppOrderNotification = () => {
    if (!store?.whatsapp || !product) {
      setShowCheckout(false);
      return;
    }

    const message = encodeURIComponent(
`🛍️ *NEW ORDER - ${store.name}*
━━━━━━━━━━━━━━━━━━━━
🆔 *Order ID:* #${placedOrderId ? placedOrderId.slice(-6).toUpperCase() : 'NEW'}
👤 *Customer:* ${checkoutForm.name}
📞 *Phone:* ${checkoutForm.phone}
📍 *Address:* ${checkoutForm.address}
${checkoutForm.notes ? `📝 *Notes:* ${checkoutForm.notes}\n` : ''}
📦 *Product:* ${product.name}
🔢 *Quantity:* ${quantity}
${selectedSize ? `📏 *Size:* ${selectedSize}\n` : ''}${selectedColor ? `🎨 *Color:* ${selectedColor}\n` : ''}
💰 *Total Amount:* ₹${totalAmount}
💳 *Payment Method:* ${paymentMethod === 'cod' ? '💵 Cash on Delivery (COD)' : '⚡ Paid via UPI'}
━━━━━━━━━━━━━━━━━━━━
Please confirm my order and shipping dispatch! ✨`
    );

    const cleanPhone = store.whatsapp.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
    setShowCheckout(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-[#1E1B4B] flex items-center justify-center text-white mb-4 shadow-md animate-pulse">
          <ShoppingBag size={24} />
        </div>
        <Loader2 className="w-6 h-6 animate-spin text-[#1E1B4B] mb-2" />
        <p className="text-xs font-bold uppercase tracking-widest text-[#94A3B8]">Loading Product Details...</p>
      </div>
    );
  }

  if (!store || !product) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] text-[#0F172A] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#1E1B4B]/5 border border-[#E8E6E1] flex items-center justify-center text-[#1E1B4B] mb-6">
          <ShoppingBag size={32} />
        </div>
        <h1 className="text-2xl font-extrabold mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>
          Product Not Found
        </h1>
        <p className="text-sm text-[#475569] max-w-sm mb-8 leading-relaxed font-medium">
          This item might have been unlisted or removed.
        </p>
        <Link 
          href={getStoreHomeHref()}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1E1B4B] text-white text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
        >
          <ArrowLeft size={16} /> Back to Store
        </Link>
      </div>
    );
  }

  const discountPercent = (product.discountPrice && product.discountPrice < product.price)
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0;

  const relatedProducts = allProducts.filter(p => p.id !== product.id).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#0F172A] pb-28 font-['Plus_Jakarta_Sans',sans-serif]">
      <Toaster position="top-center" />

      {/* ── Top Navigation Bar ── */}
      <header 
        className="sticky top-0 z-40 border-b border-[#E8E6E1] px-4 py-3 md:px-8 shadow-sm transition-colors"
        style={{ backgroundColor: bgColor, color: textColor }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Link 
            href={getStoreHomeHref()} 
            className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider hover:opacity-80 transition-opacity"
            style={{ color: textColor }}
          >
            <ArrowLeft size={18} />
            <span>{store.name}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button 
              onClick={toggleWishlist}
              className="w-10 h-10 rounded-lg border border-[#E8E6E1] bg-white/80 hover:bg-white flex items-center justify-center transition-all active:scale-95 shadow-sm text-[#0F172A]"
              title="Save to wishlist"
            >
              <Heart size={18} className={isWishlisted ? "fill-red-500 text-red-500" : ""} />
            </button>
            <button 
              onClick={handleShare}
              className="w-10 h-10 rounded-lg border border-[#E8E6E1] bg-white/80 hover:bg-white flex items-center justify-center transition-all active:scale-95 shadow-sm text-[#0F172A]"
              title="Share product"
            >
              <Share2 size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Product Layout ── */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10">
        
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#64748b] mb-6">
          <Link href={getStoreHomeHref()} className="hover:text-[#0F172A]">Store Home</Link>
          <ChevronRight size={12} />
          <span className="text-[#0F172A] font-semibold truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* ── Left: Image Gallery (5 cols on lg) ── */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-[#E8E6E1] bg-white shadow-sm">
              {product.images?.[selectedImageIndex] ? (
                <img 
                  src={product.images[selectedImageIndex]} 
                  alt={product.name} 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#F4EAE1]">
                  <ShoppingBag size={64} className="text-[#0F172A]/20" />
                </div>
              )}

              {/* Discount Badge */}
              {discountPercent > 0 && (
                <div className="absolute top-4 left-4 px-3 py-1 rounded-lg text-xs font-[Syne] font-extrabold text-white bg-[#059669] shadow-md uppercase tracking-wider">
                  {discountPercent}% Off
                </div>
              )}

              {/* Out of Stock Overlay */}
              {product.stock === 0 && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center z-10">
                  <span className="font-[Syne] font-extrabold text-[#0F172A] bg-white px-5 py-2.5 rounded-lg border border-[#E8E6E1] shadow-md uppercase tracking-wider text-sm">
                    Out of Stock
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnail switcher */}
            {product.images?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                {product.images.map((img, i) => (
                  <button 
                    key={i} 
                    onClick={() => setSelectedImageIndex(i)} 
                    className={`w-20 h-24 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${i === selectedImageIndex ? 'border-[#1E1B4B] scale-105 shadow-sm' : 'border-[#E8E6E1] opacity-70 hover:opacity-100'}`}
                  >
                    <img src={img} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: Product Specs & Ordering (7 cols on lg) ── */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            
            {/* Title & Pricing */}
            <div className="border-b border-[#E8E6E1] pb-6">
              <h1 className="font-[Syne] font-extrabold text-2xl md:text-3xl text-[#0F172A] leading-tight mb-3">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-4 mb-3">
                <span className="font-[JetBrains_Mono] text-3xl font-extrabold" style={{ color: buttonColor }}>
                  ₹{product.discountPrice || product.price}
                </span>
                {discountPercent > 0 && (
                  <span className="font-[JetBrains_Mono] text-lg line-through text-[#94A3B8]">
                    ₹{product.price}
                  </span>
                )}
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {product.stock > 0 ? '✓ In Stock' : 'Out of Stock'}
                </span>
              </div>

              <p className="text-xs text-[#64748b]">
                Inclusive of all taxes. Free express shipping on all orders.
              </p>
            </div>

            {/* Sizes with Interactive Size Chart Button */}
            {product.sizes?.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-[Syne] font-bold text-xs uppercase tracking-wider text-[#0F172A]">
                    Available Sizes
                  </span>
                  <button 
                    onClick={() => setShowSizeChart(true)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1E1B4B] hover:underline cursor-pointer"
                  >
                    <Ruler size={14} /> Size Chart
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[48px] h-11 px-4 rounded-lg border font-semibold text-xs transition-all ${selectedSize === size ? 'bg-[#0F172A] border-[#0F172A] text-white shadow-sm' : 'bg-white border-[#E8E6E1] text-[#0F172A] hover:border-[#0F172A]/40'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="flex flex-col gap-3">
                <span className="font-[Syne] font-bold text-xs uppercase tracking-wider text-[#0F172A]">
                  Color Options
                </span>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-11 h-11 rounded-lg border-2 flex items-center justify-center transition-all ${selectedColor === color ? 'border-[#0F172A] scale-110 shadow-sm' : 'border-transparent'}`}
                    >
                      <div className="w-8 h-8 rounded-md border border-[#E8E6E1]" style={{ backgroundColor: color }} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex flex-col gap-2.5">
              <span className="font-[Syne] font-bold text-xs uppercase tracking-wider text-[#0F172A]">Quantity</span>
              <div className="flex items-center border border-[#E8E6E1] rounded-lg bg-white shadow-xs w-max overflow-hidden">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                  className="w-11 h-11 flex items-center justify-center text-[#0F172A] hover:bg-[#F4EAE1] active:scale-95 transition-colors"
                >
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center font-[JetBrains_Mono] font-bold text-[#0F172A]">
                  {quantity}
                </span>
                <button 
                  onClick={() => setQuantity(quantity + 1)} 
                  className="w-11 h-11 flex items-center justify-center text-[#0F172A] hover:bg-[#F4EAE1] active:scale-95 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Actions: Add to Bag & Instant Checkout */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={addToCart}
                disabled={product.stock === 0}
                className="flex-1 h-13 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-xs uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 border-2 border-[#0F172A] bg-white text-[#0F172A] hover:bg-[#F4EAE1]"
              >
                <ShoppingCart size={18} /> Add to Cart
              </button>
              
              <button 
                onClick={startCheckout}
                disabled={product.stock === 0}
                className="flex-[1.5] h-13 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-xs uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
                style={{ backgroundColor: buttonColor, color: buttonTextColor }}
              >
                {hasCod ? 'Buy Now (COD / UPI)' : 'Instant Checkout'} <ArrowRight size={18} />
              </button>
            </div>

            {/* Direct WhatsApp Order CTA */}
            {store.whatsapp && (
              <button
                onClick={handleWhatsAppBuy}
                className="w-full h-12 rounded-lg bg-[#25D366] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm hover:opacity-90 active:scale-95 transition-all"
              >
                <MessageCircle size={18} /> Order Directly on WhatsApp
              </button>
            )}

            {/* Trust Features & Guarantee Checklist */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E8E6E1]">
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#E8E6E1]">
                <Truck size={18} className="text-[#059669]" />
                <div className="text-left">
                  <p className="font-bold text-xs text-[#0F172A]">Fast Delivery</p>
                  <p className="text-[10px] text-[#64748b]">Dispatched in 24-48 hours</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#E8E6E1]">
                <ShieldCheck size={18} className="text-[#1E1B4B]" />
                <div className="text-left">
                  <p className="font-bold text-xs text-[#0F172A]">100% Genuine</p>
                  <p className="text-[10px] text-[#64748b]">Direct from artisan / seller</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#E8E6E1]">
                <Banknote size={18} className="text-[#D97706]" />
                <div className="text-left">
                  <p className="font-bold text-xs text-[#0F172A]">Payment Options</p>
                  <p className="text-[10px] text-[#64748b]">{hasCod ? 'COD & UPI Accepted' : 'Direct UPI / QR'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#E8E6E1]">
                <RotateCcw size={18} className="text-[#2563EB]" />
                <div className="text-left">
                  <p className="font-bold text-xs text-[#0F172A]">Easy Returns</p>
                  <p className="text-[10px] text-[#64748b]">7-day replacement support</p>
                </div>
              </div>
            </div>

            {/* Description & Details */}
            {product.description && (
              <div className="border-t border-[#E8E6E1] pt-6">
                <h3 className="font-[Syne] font-extrabold text-sm uppercase tracking-wider text-[#0F172A] mb-3">
                  Product Description & Specifications
                </h3>
                <div className="text-sm text-[#475569] leading-relaxed whitespace-pre-line bg-white p-5 rounded-xl border border-[#E8E6E1]">
                  {product.description}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Related Products from Store ── */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-10 border-t border-[#E8E6E1]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-[Syne] font-extrabold text-xl text-[#0F172A]">
                More from {store.name}
              </h2>
              <Link 
                href={getStoreHomeHref()} 
                className="text-xs font-bold text-[#1E1B4B] hover:underline"
              >
                View All Items →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedProducts.map(rel => (
                <Link 
                  key={rel.id} 
                  href={getProductHref(rel.id)}
                  className="group flex flex-col gap-2 rounded-lg"
                >
                  <div className="aspect-[4/5] rounded-lg overflow-hidden border border-[#E8E6E1] bg-white group-hover:shadow-md transition-shadow">
                    {rel.images?.[0] ? (
                      <img src={rel.images[0]} alt={rel.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#F4EAE1]"><ShoppingBag size={24} className="text-[#94A3B8]" /></div>
                    )}
                  </div>
                  <h4 className="font-semibold text-xs text-[#0F172A] line-clamp-1 group-hover:text-[#1E1B4B]">{rel.name}</h4>
                  <p className="font-[JetBrains_Mono] font-extrabold text-xs" style={{ color: buttonColor }}>₹{rel.discountPrice || rel.price}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ── Interactive Size Chart Modal ── */}
      <AnimatePresence>
        {showSizeChart && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSizeChart(false)}
              className="fixed inset-0 bg-black/60 z-[300] backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg bg-white rounded-xl p-6 shadow-2xl z-[310] text-[#0F172A] border border-[#E8E6E1]"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8E6E1]">
                <div className="flex items-center gap-2">
                  <Ruler size={20} className="text-[#1E1B4B]" />
                  <h3 className="font-[Syne] font-extrabold text-base">Standard Size Measurement Guide</h3>
                </div>
                <button onClick={() => setShowSizeChart(false)} className="text-[#94A3B8] hover:text-[#0F172A]">
                  <X size={20} />
                </button>
              </div>

              <p className="text-xs text-[#64748b] mb-4">
                All measurements are in <span className="font-bold text-[#0F172A]">Inches (in)</span>. For a relaxed fit, order one size larger.
              </p>

              <div className="overflow-x-auto rounded-lg border border-[#E8E6E1] mb-5">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FDFBF7] border-b border-[#E8E6E1] font-bold text-[#1E1B4B]">
                      <th className="p-3">Size</th>
                      <th className="p-3">Chest / Bust</th>
                      <th className="p-3">Length</th>
                      <th className="p-3">Waist</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E6E1]">
                    <tr><td className="p-3 font-bold">S</td><td className="p-3">36 - 38&quot;</td><td className="p-3">27&quot;</td><td className="p-3">30 - 32&quot;</td></tr>
                    <tr className="bg-[#FDFBF7]/50"><td className="p-3 font-bold">M</td><td className="p-3">38 - 40&quot;</td><td className="p-3">28&quot;</td><td className="p-3">32 - 34&quot;</td></tr>
                    <tr><td className="p-3 font-bold">L</td><td className="p-3">40 - 42&quot;</td><td className="p-3">29&quot;</td><td className="p-3">34 - 36&quot;</td></tr>
                    <tr className="bg-[#FDFBF7]/50"><td className="p-3 font-bold">XL</td><td className="p-3">42 - 44&quot;</td><td className="p-3">30&quot;</td><td className="p-3">36 - 38&quot;</td></tr>
                    <tr><td className="p-3 font-bold">XXL</td><td className="p-3">44 - 46&quot;</td><td className="p-3">31&quot;</td><td className="p-3">38 - 40&quot;</td></tr>
                  </tbody>
                </table>
              </div>

              <button 
                onClick={() => setShowSizeChart(false)}
                className="w-full h-11 rounded-lg bg-[#0F172A] text-white font-bold text-xs uppercase tracking-wider"
              >
                Close Guide
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Express Checkout Modal (Direct Product Buy) ── */}
      <AnimatePresence>
        {showCheckout && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { if (!submitting) setShowCheckout(false); }}
              className="fixed inset-0 bg-black/50 z-[300] backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-[5vh] md:top-1/2 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg bg-white rounded-xl shadow-2xl z-[310] overflow-hidden flex flex-col max-h-[90vh] border border-[#E8E6E1]"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 md:p-5 border-b border-[#E8E6E1] bg-[#FDFBF7]">
                <div>
                  <h2 className="font-[Syne] font-extrabold text-lg text-[#0F172A]">
                    {checkoutStep === 3 ? 'Order Confirmed!' : 'Express Checkout'}
                  </h2>
                  <p className="text-xs text-[#64748b] font-medium">
                    {checkoutStep === 1 ? 'Step 1 of 2: Shipping details' : checkoutStep === 2 ? 'Step 2 of 2: Payment method' : 'Thank you for your order'}
                  </p>
                </div>
                {checkoutStep !== 3 && (
                  <button 
                    onClick={() => setShowCheckout(false)} 
                    disabled={submitting}
                    className="w-10 h-10 rounded-lg hover:bg-[#E8E6E1] flex items-center justify-center text-[#0F172A]"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>

              {/* Content */}
              <div className="p-5 overflow-y-auto no-scrollbar">
                
                {/* Step 1: Customer Details */}
                {checkoutStep === 1 && (
                  <div className="flex flex-col gap-4">
                    <div className="p-3.5 rounded-lg border border-[#E8E6E1] bg-[#FDFBF7] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-md overflow-hidden bg-white border border-[#E8E6E1] shrink-0">
                          {product.images?.[0] ? (
                            <img src={product.images[0]} alt="thumb" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={18} className="text-[#94A3B8]" /></div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-xs text-[#0F172A] line-clamp-1">{product.name}</p>
                          <p className="text-[11px] text-[#64748b]">Qty: {quantity} {selectedSize ? `• Size: ${selectedSize}` : ''} {selectedColor ? `• Color: ${selectedColor}` : ''}</p>
                        </div>
                      </div>
                      <span className="font-[JetBrains_Mono] font-extrabold text-sm text-[#0F172A]">
                        ₹{totalAmount}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#1E1B4B] uppercase tracking-wider mb-1">Your Full Name *</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Priya Das" 
                          value={checkoutForm.name} 
                          onChange={e => setCheckoutForm({...checkoutForm, name: e.target.value})} 
                          className="w-full h-11 px-3.5 rounded-lg border border-[#E8E6E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1E1B4B]" 
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#1E1B4B] uppercase tracking-wider mb-1">WhatsApp / Phone Number *</label>
                        <input 
                          type="tel" 
                          placeholder="+91 98765 43210" 
                          value={checkoutForm.phone} 
                          onChange={e => setCheckoutForm({...checkoutForm, phone: e.target.value})} 
                          className="w-full h-11 px-3.5 rounded-lg border border-[#E8E6E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1E1B4B]" 
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#1E1B4B] uppercase tracking-wider mb-1">Complete Delivery Address *</label>
                        <textarea 
                          placeholder="House / Flat No, Street, Landmark, City, Pincode" 
                          value={checkoutForm.address} 
                          onChange={e => setCheckoutForm({...checkoutForm, address: e.target.value})} 
                          rows={3} 
                          className="w-full p-3.5 rounded-lg border border-[#E8E6E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1E1B4B] resize-none" 
                          required
                        />
                      </div>
                    </div>

                    <button 
                      onClick={() => {
                        if (!checkoutForm.name.trim() || !checkoutForm.phone.trim() || !checkoutForm.address.trim()) {
                          toast.error('Please fill in your name, phone, and delivery address');
                          return;
                        }
                        setCheckoutStep(2);
                      }} 
                      className="w-full h-12 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-md mt-2" 
                      style={{ backgroundColor: buttonColor, color: buttonTextColor }}
                    >
                      Continue to Payment <ArrowRight size={16} />
                    </button>
                  </div>
                )}

                {/* Step 2: Payment Options */}
                {checkoutStep === 2 && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <span className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-2.5">
                        Payment Method
                      </span>
                      <div className="grid grid-cols-1 gap-2.5">
                        
                        {/* Option: Cash on Delivery (COD) - strictly enabled only if seller enabled COD */}
                        {hasCod && (
                          <div 
                            onClick={() => setPaymentMethod('cod')}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all flex items-start gap-3.5 ${paymentMethod === 'cod' ? 'border-[#059669] bg-emerald-50/50 shadow-xs' : 'border-[#E8E6E1] hover:border-slate-300'}`}
                          >
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 shrink-0 ${paymentMethod === 'cod' ? 'border-[#059669] bg-[#059669]' : 'border-[#94A3B8]'}`}>
                              {paymentMethod === 'cod' && <Check size={12} className="text-white stroke-[3]" />}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <Banknote size={18} className="text-[#059669]" />
                                <span className="font-bold text-sm text-[#0F172A]">Cash on Delivery (COD)</span>
                              </div>
                              <p className="text-xs text-[#64748b] mt-0.5">
                                Place order immediately. Pay cash when package is delivered to your doorstep.
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Option: UPI QR */}
                        {hasUpi && (
                          <div 
                            onClick={() => setPaymentMethod('upi')}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all flex items-start gap-3.5 ${paymentMethod === 'upi' ? 'border-[#1E1B4B] bg-[#1E1B4B]/5 shadow-xs' : 'border-[#E8E6E1] hover:border-slate-300'}`}
                          >
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 shrink-0 ${paymentMethod === 'upi' ? 'border-[#1E1B4B] bg-[#1E1B4B]' : 'border-[#94A3B8]'}`}>
                              {paymentMethod === 'upi' && <Check size={12} className="text-white stroke-[3]" />}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <QrCode size={18} className="text-[#1E1B4B]" />
                                <span className="font-bold text-sm text-[#0F172A]">Direct UPI / QR Payment</span>
                              </div>
                              <p className="text-xs text-[#64748b] mt-0.5">
                                Scan & pay with Google Pay, PhonePe, Paytm, BHIM with zero extra fees.
                              </p>
                            </div>
                          </div>
                        )}

                        {!hasCod && !hasUpi && (
                          <div className="p-4 rounded-lg border border-[#E8E6E1] bg-[#FDFBF7] text-xs text-[#64748b]">
                            Order details will be confirmed directly by the seller via WhatsApp.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Clean UPI App Redirection & ID Copy Block */}
                    {paymentMethod === 'upi' && hasUpi && (
                      <div className="p-4 rounded-xl border border-[#E8E6E1] bg-[#FDFBF7] flex flex-col gap-3.5">
                        <div className="flex items-center justify-between px-1">
                          <span className="text-xs font-semibold text-[#64748b]">Total Payable:</span>
                          <span className="font-[JetBrains_Mono] font-extrabold text-base text-[#059669]">
                            ₹{totalAmount}
                          </span>
                        </div>

                        {/* Direct 1-Tap UPI Intent Link (Opens GPay, PhonePe, Paytm, BHIM) */}
                        <a
                          href={`upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${totalAmount}&cu=INR&tn=Order`}
                          className="w-full h-12 rounded-lg text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all text-center"
                          style={{ backgroundColor: '#1E1B4B' }}
                        >
                          <ExternalLink size={16} /> Pay via UPI App (GPay / PhonePe / Paytm)
                        </a>

                        {/* Copy UPI ID Box */}
                        <div className="flex items-center justify-between p-3 rounded-lg border border-[#E8E6E1] bg-white">
                          <div className="overflow-hidden mr-2">
                            <p className="text-[10px] uppercase font-bold text-[#94A3B8] tracking-wider">UPI ID</p>
                            <p className="font-[JetBrains_Mono] font-extrabold text-xs sm:text-sm text-[#0F172A] truncate">
                              {store.upiId}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(store.upiId);
                              toast.success('UPI ID copied!');
                            }}
                            className="px-3 py-1.5 rounded-md bg-[#F4EAE1] hover:bg-[#E8E6E1] text-[#1E1B4B] text-xs font-bold transition-colors flex items-center gap-1 shrink-0"
                          >
                            <Copy size={13} /> Copy ID
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-2.5 pt-2">
                      <button 
                        onClick={handlePlaceOrder} 
                        disabled={submitting} 
                        className="w-full h-12 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md disabled:opacity-60" 
                        style={{ backgroundColor: paymentMethod === 'cod' ? '#059669' : buttonColor, color: '#FFFFFF' }}
                      >
                        {submitting ? (
                          <Loader2 className="animate-spin" size={18} />
                        ) : paymentMethod === 'cod' ? (
                          <><CheckCircle2 size={18} /> Place Order (Cash on Delivery)</>
                        ) : (
                          <><ShieldCheck size={18} /> Confirm & Place Order</>
                        )}
                      </button>
                      
                      <button 
                        onClick={() => setCheckoutStep(1)} 
                        disabled={submitting}
                        className="w-full h-10 rounded-lg text-xs font-bold text-[#64748b] hover:text-[#0F172A] hover:bg-[#F4EAE1] flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <ArrowLeft size={16} /> Back to details
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: Confirmation */}
                {checkoutStep === 3 && (
                  <div className="flex flex-col items-center text-center py-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-[#059669] mb-4">
                      <CheckCircle2 size={36} />
                    </div>

                    <h3 className="font-[Syne] font-extrabold text-xl text-[#0F172A] mb-1">
                      {paymentMethod === 'cod' ? 'Order Placed with COD!' : 'Order Placed Successfully!'}
                    </h3>
                    <p className="text-xs text-[#64748b] max-w-xs leading-relaxed mb-6 font-medium">
                      Your order for <span className="font-bold text-[#0F172A]">₹{totalAmount}</span> has been logged. Tap below to send order confirmation to the seller on WhatsApp.
                    </p>

                    <button
                      onClick={sendWhatsAppOrderNotification}
                      className="w-full h-12 rounded-lg bg-[#25D366] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:scale-102 active:scale-95 transition-all"
                    >
                      <MessageCircle size={18} /> Open & Confirm on WhatsApp
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── "Powered by Instant Store" Footer ── */}
      <footer className="mt-20 pt-10 pb-12 border-t border-[#E8E6E1] text-center flex flex-col items-center justify-center gap-2.5">
        <a
          href="https://instant-store.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E8E6E1] bg-white shadow-xs hover:shadow-md transition-all hover:scale-105 active:scale-95 text-xs font-semibold text-[#0F172A]"
        >
          <span className="text-[#94A3B8] font-medium">Powered by</span>
          <span className="font-extrabold tracking-tight font-[Syne]">Instant Store</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
        </a>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">
          Create your zero-commission online store in 60s
        </p>
      </footer>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
