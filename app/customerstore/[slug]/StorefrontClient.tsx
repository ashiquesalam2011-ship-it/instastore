'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { StoreData, ProductData, createOrder } from '@/lib/store-operations';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, X, MessageCircle, ArrowRight, Check,
  ChevronLeft, ShieldCheck, Mail, MapPin, Share2, Loader2, Sparkles, Plus, Minus,
  Search, Heart, Trash2, ShoppingCart, CreditCard, Banknote, QrCode, ExternalLink, CheckCircle2, Copy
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

interface CartItem {
  id: string; // unique item id: productId_size_color
  productId: string;
  product: ProductData;
  quantity: number;
  size?: string;
  color?: string;
  price: number;
}

interface StorefrontClientProps {
  store: StoreData;
  products: ProductData[];
  ownerPlan: string;
}

export default function StorefrontClient({ store, products, ownerPlan }: StorefrontClientProps) {
  // ── Category & Search State ──
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // ── Product Modal State ──
  const [selectedProduct, setSelectedProduct] = useState<ProductData | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  // ── Wishlist State ──
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [showWishlistDrawer, setShowWishlistDrawer] = useState(false);

  // ── Cart State ──
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);

  // ── Checkout Modal State ──
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [checkoutForm, setCheckoutForm] = useState({ name: '', phone: '', address: '', notes: '' });
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi'>('cod');
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1); // 1: details, 2: payment/review, 3: success
  const [submitting, setSubmitting] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');

  // ── Theme Variables ──
  const primaryColor = store.primaryColor || '#1E1B4B';
  const buttonColor = store.buttonColor || primaryColor;
  const buttonTextColor = getContrastColor(buttonColor);
  const bgColor = store.backgroundColor || '#FDFBF7';
  const textColor = getContrastColor(bgColor);

  // ── Plan & Payment Capability Checks ──
  // Pro plan (₹3,499 pack) unlocks direct UPI payments with merchant's personal UPI ID
  const hasUpi = Boolean(store.upiId && (ownerPlan === 'pro' || ownerPlan === 'growth' || store.upiId.trim().length > 0));
  // STRICT: COD option is ONLY enabled if the seller has enabled COD in their dashboard
  const hasCod = store.enableCod === true;

  // ── LocalStorage & Title Sync ──
  useEffect(() => {
    if (typeof document !== 'undefined' && store?.name) {
      document.title = `${store.name} — Instant Store`;
    }
    try {
      const savedWishlist = localStorage.getItem(`instastore_wishlist_${store.id}`);
      if (savedWishlist) setWishlistIds(JSON.parse(savedWishlist));

      const savedCart = localStorage.getItem(`instastore_cart_${store.id}`);
      if (savedCart) setCartItems(JSON.parse(savedCart));
    } catch (e) {
      console.error('Storage sync error', e);
    }
  }, [store.id, store.name]);

  const getProductHref = (prodId: string) => {
    if (typeof window !== 'undefined') {
      const host = window.location.host.toLowerCase();
      if (host.includes(store.slug)) {
        return `/product/${prodId}`;
      }
    }
    return `/customerstore/${store.slug}/product/${prodId}`;
  };

  const saveWishlist = (newIds: string[]) => {
    setWishlistIds(newIds);
    try {
      localStorage.setItem(`instastore_wishlist_${store.id}`, JSON.stringify(newIds));
    } catch (e) {
      console.error(e);
    }
  };

  const saveCart = (newCart: CartItem[]) => {
    setCartItems(newCart);
    try {
      localStorage.setItem(`instastore_cart_${store.id}`, JSON.stringify(newCart));
    } catch (e) {
      console.error(e);
    }
  };

  // ── Wishlist Toggle ──
  const toggleWishlist = (productId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (wishlistIds.includes(productId)) {
      saveWishlist(wishlistIds.filter(id => id !== productId));
      toast.success('Removed from wishlist');
    } else {
      saveWishlist([...wishlistIds, productId]);
      toast.success('Added to wishlist ❤️');
    }
  };

  // ── Cart Operations ──
  const addToCart = (product: ProductData, qty: number, size?: string, color?: string) => {
    const itemKey = `${product.id}_${size || 'none'}_${color || 'none'}`;
    const price = product.discountPrice || product.price;

    const existingIndex = cartItems.findIndex(i => i.id === itemKey);
    let updatedCart: CartItem[];

    if (existingIndex > -1) {
      updatedCart = cartItems.map((item, idx) => 
        idx === existingIndex ? { ...item, quantity: item.quantity + qty } : item
      );
    } else {
      updatedCart = [
        ...cartItems,
        {
          id: itemKey,
          productId: product.id,
          product,
          quantity: qty,
          size,
          color,
          price,
        }
      ];
    }

    saveCart(updatedCart);
    toast.success(`Added ${product.name} to bag 🛍️`);
  };

  const updateCartQty = (itemKey: string, delta: number) => {
    const updated = cartItems.map(item => {
      if (item.id === itemKey) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean) as CartItem[];

    saveCart(updated);
  };

  const removeCartItem = (itemKey: string) => {
    saveCart(cartItems.filter(i => i.id !== itemKey));
    toast.success('Item removed');
  };

  const totalCartCount = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [cartItems]);

  const totalCartAmount = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cartItems]);

  // ── Categories & Filtering ──
  const categories = useMemo(() => {
    const cats = new Set<string>();
    cats.add('All');
    products.forEach(p => {
      const cat = (p as any).category;
      if (cat) cats.add(cat);
    });
    return Array.from(cats);
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = selectedCategory === 'All' || (product as any).category === selectedCategory;
      const matchesSearch = !searchQuery.trim() || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sizes?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
        product.colors?.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const wishlistProducts = useMemo(() => {
    return products.filter(p => wishlistIds.includes(p.id));
  }, [products, wishlistIds]);

  // ── Checkout Initiation ──
  const startDirectBuy = (product: ProductData) => {
    const price = product.discountPrice || product.price;
    const directItem: CartItem = {
      id: `${product.id}_${selectedSize || 'none'}_${selectedColor || 'none'}`,
      productId: product.id,
      product,
      quantity,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
      price,
    };
    setCheckoutItems([directItem]);
    setSelectedProduct(null);
    setPaymentMethod(hasCod ? 'cod' : 'upi');
    setCheckoutStep(1);
    setShowCheckout(true);
  };

  const startCartCheckout = () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    setCheckoutItems([...cartItems]);
    setShowCartDrawer(false);
    setPaymentMethod(hasCod ? 'cod' : 'upi');
    setCheckoutStep(1);
    setShowCheckout(true);
  };

  const checkoutTotalAmount = useMemo(() => {
    return checkoutItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [checkoutItems]);

  // ── Order Placement Logic ──
  const handlePlaceOrder = async () => {
    if (!checkoutForm.name.trim() || !checkoutForm.phone.trim() || !checkoutForm.address.trim()) {
      toast.error('Please fill in your name, phone, and delivery address');
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        customerName: checkoutForm.name.trim(),
        customerPhone: checkoutForm.phone.trim(),
        customerAddress: checkoutForm.address.trim(),
        productId: checkoutItems.map(i => i.productId).join(', '),
        productName: checkoutItems.map(i => `${i.product.name} (x${i.quantity}${i.size ? ` / ${i.size}` : ''}${i.color ? ` / ${i.color}` : ''})`).join(', '),
        amount: checkoutTotalAmount,
        paymentStatus: (paymentMethod === 'cod' ? 'pending' : 'pending') as 'pending',
        paymentMethod: paymentMethod,
        items: checkoutItems.map(item => ({
          productId: item.productId,
          productName: item.product.name,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
          image: item.product.images?.[0] || '',
        })),
        orderStatus: 'new' as const,
      };

      const orderId = await createOrder(store.id, orderPayload);
      setPlacedOrderId(orderId);
      setCheckoutStep(3);

      // Clear cart items that were checked out
      if (checkoutItems.length > 1 || checkoutItems[0]?.id === cartItems[0]?.id) {
        saveCart([]);
      }

      toast.success(paymentMethod === 'cod' ? '🎉 COD Order placed directly!' : '🎉 Order initiated successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Order failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── WhatsApp Order Forwarder ──
  const sendWhatsAppOrderNotification = () => {
    if (!store.whatsapp) {
      toast.success('Order recorded with store!');
      setShowCheckout(false);
      return;
    }

    const itemsSummary = checkoutItems.map((item, idx) => 
      `${idx + 1}. *${item.product.name}*\n   Qty: ${item.quantity}${item.size ? ` | Size: ${item.size}` : ''}${item.color ? ` | Color: ${item.color}` : ''} → ₹${item.price * item.quantity}`
    ).join('\n');

    const message = encodeURIComponent(
`🛍️ *NEW ORDER - ${store.name}*
━━━━━━━━━━━━━━━━━━━━
🆔 *Order ID:* #${placedOrderId ? placedOrderId.slice(-6).toUpperCase() : 'NEW'}
👤 *Customer:* ${checkoutForm.name}
📞 *Phone:* ${checkoutForm.phone}
📍 *Address:* ${checkoutForm.address}
${checkoutForm.notes ? `📝 *Notes:* ${checkoutForm.notes}\n` : ''}
📦 *Items Ordered:*
${itemsSummary}

💰 *Total Amount:* ₹${checkoutTotalAmount}
💳 *Payment Method:* ${paymentMethod === 'cod' ? '💵 Cash on Delivery (COD)' : '⚡ Paid via UPI'}
━━━━━━━━━━━━━━━━━━━━
Please confirm my order and shipping status! ✨`
    );

    const cleanPhone = store.whatsapp.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
    setShowCheckout(false);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: store.name,
          text: store.tagline || store.description,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Store link copied to clipboard!');
      }
    } catch (err) {
      console.error('Share error', err);
    }
  };

  const closeProductModal = () => {
    setSelectedProduct(null);
    setQuantity(1);
    setSelectedSize('');
    setSelectedColor('');
  };

  return (
    <div 
      className="min-h-screen bg-[#FDFBF7] text-[#0F172A] pb-24 font-['Plus_Jakarta_Sans',sans-serif]"
      style={{ '--store-bg': bgColor, '--store-text': textColor } as any}
    >
      <Toaster position="top-center" />
      
      {/* ── Top Announcement Banner (if configured) ── */}
      {store.showBanner && store.banner && (
        <div className="w-full h-32 md:h-48 overflow-hidden relative border-b border-[#E8E6E1]">
          <img src={store.banner} alt={`${store.name} Banner`} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4 md:p-6">
            <span className="text-white font-[Syne] font-extrabold text-lg md:text-2xl drop-shadow-md">{store.name}</span>
          </div>
        </div>
      )}

      {/* ── Main Sticky Header ── */}
      <header 
        className="sticky top-0 z-40 border-b border-[#E8E6E1] px-4 py-3 md:px-8 shadow-sm transition-colors"
        style={{ backgroundColor: bgColor, color: textColor }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            {store.logo ? (
              <img src={store.logo} alt={store.name} className="w-10 h-10 md:w-12 md:h-12 object-cover rounded-lg border border-[#E8E6E1] bg-white shadow-sm shrink-0" />
            ) : (
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg bg-white border border-[#E8E6E1] flex items-center justify-center shadow-sm shrink-0">
                <ShoppingBag size={20} className="text-[#0F172A]" />
              </div>
            )}
            <div className="flex flex-col">
              <h1 className="font-[Syne] font-extrabold text-lg md:text-xl leading-tight line-clamp-1" style={{ color: textColor }}>
                {store.name}
              </h1>
              {store.tagline && (
                <p className="text-xs opacity-75 line-clamp-1 font-medium" style={{ color: textColor }}>
                  {store.tagline}
                </p>
              )}
            </div>
          </div>

          {/* Header Action Buttons: Search, Wishlist, Cart, Share */}
          <div className="flex items-center gap-2">
            {/* Search Toggle */}
            <button 
              onClick={() => setShowSearch(!showSearch)}
              className="w-10 h-10 rounded-lg border border-[#E8E6E1] bg-white/70 hover:bg-white flex items-center justify-center transition-all active:scale-95 shadow-sm text-[#0F172A]"
              title="Search products"
            >
              <Search size={18} />
            </button>

            {/* Wishlist Button */}
            <button 
              onClick={() => setShowWishlistDrawer(true)}
              className="w-10 h-10 rounded-lg border border-[#E8E6E1] bg-white/70 hover:bg-white flex items-center justify-center transition-all active:scale-95 shadow-sm text-[#0F172A] relative"
              title="Saved items"
            >
              <Heart size={18} className={wishlistIds.length > 0 ? "fill-red-500 text-red-500" : ""} />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center font-mono">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button 
              onClick={() => setShowCartDrawer(true)}
              className="h-10 px-3 rounded-lg border border-[#E8E6E1] bg-white/70 hover:bg-white flex items-center gap-2 transition-all active:scale-95 shadow-sm text-[#0F172A] relative"
              title="Shopping cart"
            >
              <ShoppingCart size={18} />
              {totalCartCount > 0 && (
                <span className="font-[JetBrains_Mono] text-xs font-bold text-[#0F172A]">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Share Button */}
            <button 
              onClick={handleShare}
              className="w-10 h-10 rounded-lg border border-[#E8E6E1] bg-white/70 hover:bg-white flex items-center justify-center transition-all active:scale-95 shadow-sm text-[#0F172A] hidden sm:flex"
              title="Share store"
            >
              <Share2 size={18} />
            </button>
          </div>
        </div>

        {/* Expandable Search Input */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden pt-3 max-w-7xl mx-auto"
            >
              <div className="relative flex items-center">
                <Search size={18} className="absolute left-3.5 text-[#94A3B8]" />
                <input
                  type="text"
                  placeholder="Search products by name, color, size..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 pl-10 pr-10 rounded-lg border border-[#E8E6E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1E1B4B] shadow-inner"
                  autoFocus
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 text-[#94A3B8] hover:text-[#0F172A]"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Main Store Content ── */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
        
        {/* Category Filter Pills */}
        <div className="flex overflow-x-auto no-scrollbar gap-2 mb-6 pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="min-w-fit h-10 px-5 rounded-full font-[Plus_Jakarta_Sans] text-xs font-semibold transition-all active:scale-95 flex items-center justify-center border shadow-xs"
              style={{
                backgroundColor: selectedCategory === cat ? buttonColor : 'white',
                color: selectedCategory === cat ? buttonTextColor : '#0F172A',
                borderColor: selectedCategory === cat ? buttonColor : '#E8E6E1',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Results Notice (if active) */}
        {searchQuery && (
          <div className="flex items-center justify-between mb-4 px-1 text-xs text-[#64748b] font-medium">
            <span>Found {filteredProducts.length} items for &quot;{searchQuery}&quot;</span>
            <button onClick={() => setSearchQuery('')} className="underline text-[#1E1B4B] font-bold">Clear Search</button>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center bg-white rounded-xl border border-[#E8E6E1] p-8 shadow-sm">
            <ShoppingBag size={48} className="text-[#E8E6E1] mb-4" />
            <h3 className="font-[Syne] font-bold text-base text-[#0F172A] mb-1">No products found</h3>
            <p className="font-[Plus_Jakarta_Sans] text-xs text-[#64748b] max-w-xs">
              {searchQuery ? `No matches found for "${searchQuery}". Try a different keyword.` : 'This collection currently has no listed items.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
            {filteredProducts.map((product) => {
              const isWishlisted = wishlistIds.includes(product.id);
              const discountPercent = (product.discountPrice && product.discountPrice < product.price) 
                ? Math.round((1 - product.discountPrice / product.price) * 100)
                : 0;

              return (
                <Link
                  key={product.id}
                  href={getProductHref(product.id)}
                  className="group cursor-pointer flex flex-col gap-2.5 rounded-lg hover:-translate-y-1 transition-all duration-200"
                >
                  {/* Product Card Image Frame */}
                  <div className="relative aspect-[4/5] rounded-lg overflow-hidden border border-[#E8E6E1] bg-white shadow-sm group-hover:shadow-md transition-shadow">
                    {product.images?.[0] ? (
                      <img 
                        src={product.images[0]} 
                        alt={product.name} 
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#F4EAE1]">
                        <ShoppingBag size={32} className="text-[#0F172A]/20" />
                      </div>
                    )}
                    
                    {/* Out of Stock Overlay */}
                    {product.stock === 0 && (
                      <div className="absolute inset-0 bg-white/75 backdrop-blur-xs flex items-center justify-center z-10">
                        <span className="font-[Syne] font-bold text-[#0F172A] bg-white px-3 py-1.5 rounded-md border border-[#E8E6E1] shadow-sm uppercase tracking-wider text-[10px]">
                          Out of Stock
                        </span>
                      </div>
                    )}

                    {/* Discount Badge */}
                    {discountPercent > 0 && (
                      <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-[Syne] font-extrabold text-white bg-[#059669] shadow-xs uppercase">
                        {discountPercent}% Off
                      </div>
                    )}

                    {/* Wishlist Button (Top Right) */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleWishlist(product.id, e);
                      }}
                      className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs border border-[#E8E6E1] flex items-center justify-center shadow-sm hover:scale-110 active:scale-95 transition-transform z-20"
                      title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                    >
                      <Heart 
                        size={14} 
                        className={isWishlisted ? "fill-red-500 text-red-500" : "text-[#0F172A]"} 
                      />
                    </button>
                  </div>
                  
                  {/* Product Metadata */}
                  <div className="flex flex-col gap-0.5 px-1">
                    <h3 className="font-[Plus_Jakarta_Sans] font-semibold text-sm text-[#0F172A] line-clamp-1 group-hover:text-[#1E1B4B]">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <p className="font-[JetBrains_Mono] font-extrabold text-sm" style={{ color: buttonColor }}>
                        ₹{product.discountPrice || product.price}
                      </p>
                      {discountPercent > 0 && (
                        <p className="font-[JetBrains_Mono] text-xs line-through text-[#94A3B8]">
                          ₹{product.price}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* ── Floating WhatsApp Support Button ── */}
      {store.showWhatsappButton && store.whatsapp && (
        <a
          href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg z-[100] hover:scale-110 active:scale-95 transition-transform"
          title="Chat on WhatsApp"
        >
          <MessageCircle size={28} />
        </a>
      )}

      {/* ── Product Detail Bottom Sheet Modal ── */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeProductModal}
              className="fixed inset-0 bg-black/50 z-[200] backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              drag="y"
              dragConstraints={{ top: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, { offset, velocity }) => {
                if (offset.y > 120 || velocity.y > 600) closeProductModal();
              }}
              className="fixed bottom-0 left-0 right-0 z-[210] bg-white rounded-t-2xl shadow-2xl flex flex-col md:left-auto md:right-0 md:top-0 md:bottom-0 md:w-[500px] md:rounded-l-2xl md:rounded-tr-none h-[88vh] md:h-full border-t md:border-t-0 md:border-l border-[#E8E6E1]"
            >
              {/* Drag Handle (Mobile) */}
              <div className="w-full flex justify-center py-3.5 md:hidden cursor-grab active:cursor-grabbing">
                <div className="w-12 h-1.5 rounded-full bg-[#E8E6E1]" />
              </div>
              
              <div className="flex-1 overflow-y-auto no-scrollbar pb-28">
                {/* Product Image Gallery */}
                <div className="w-full aspect-[4/5] md:aspect-square bg-[#F4EAE1] relative">
                  {selectedProduct.images?.[selectedImageIndex] ? (
                    <img 
                      src={selectedProduct.images[selectedImageIndex]} 
                      alt={selectedProduct.name} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag size={64} className="text-[#0F172A]/10" />
                    </div>
                  )}

                  {/* Multi-image thumbnail switcher */}
                  {selectedProduct.images?.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 p-1.5 rounded-lg bg-white/90 backdrop-blur-md border border-[#E8E6E1] shadow-sm">
                      {selectedProduct.images.map((img, i) => (
                        <button 
                          key={i} 
                          onClick={() => setSelectedImageIndex(i)} 
                          className={`w-9 h-9 rounded-md overflow-hidden border-2 transition-all ${i === selectedImageIndex ? 'border-[#1E1B4B] scale-105' : 'border-transparent opacity-60'}`}
                        >
                          <img src={img} alt="thumb" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Close button (Desktop) */}
                  <button 
                    onClick={closeProductModal} 
                    className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-white/90 backdrop-blur-md border border-[#E8E6E1] flex items-center justify-center shadow-sm text-[#0F172A] hover:bg-white hidden md:flex"
                  >
                    <X size={20} />
                  </button>

                  {/* Wishlist toggle in modal */}
                  <button
                    onClick={() => toggleWishlist(selectedProduct.id)}
                    className="absolute top-4 left-4 w-10 h-10 rounded-lg bg-white/90 backdrop-blur-md border border-[#E8E6E1] flex items-center justify-center shadow-sm"
                  >
                    <Heart 
                      size={18} 
                      className={wishlistIds.includes(selectedProduct.id) ? "fill-red-500 text-red-500" : "text-[#0F172A]"} 
                    />
                  </button>
                </div>
                
                {/* Details Section */}
                <div className="p-6 md:p-8 flex flex-col gap-6">
                  <div>
                    <h2 className="font-[Syne] font-extrabold text-2xl text-[#0F172A] mb-2 leading-snug">
                      {selectedProduct.name}
                    </h2>
                    <div className="flex items-baseline gap-3">
                      <span className="font-[JetBrains_Mono] text-2xl font-extrabold" style={{ color: buttonColor }}>
                        ₹{selectedProduct.discountPrice || selectedProduct.price}
                      </span>
                      {selectedProduct.discountPrice > 0 && (
                        <span className="font-[JetBrains_Mono] text-sm line-through text-[#94A3B8]">
                          ₹{selectedProduct.price}
                        </span>
                      )}
                    </div>
                  </div>

                  {selectedProduct.description && (
                    <div className="font-[Plus_Jakarta_Sans] text-sm text-[#475569] leading-relaxed border-t border-[#E8E6E1] pt-4">
                      {selectedProduct.description}
                    </div>
                  )}

                  {/* Sizes */}
                  {selectedProduct.sizes?.length > 0 && (
                    <div className="flex flex-col gap-2.5">
                      <span className="font-[Syne] font-bold text-xs uppercase tracking-wider text-[#0F172A]">Select Size</span>
                      <div className="flex flex-wrap gap-2">
                        {selectedProduct.sizes.map(size => (
                          <button
                            key={size}
                            onClick={() => setSelectedSize(size)}
                            className={`min-w-[44px] h-10 px-4 rounded-lg border font-[Plus_Jakarta_Sans] font-semibold text-xs transition-all ${selectedSize === size ? 'bg-[#0F172A] border-[#0F172A] text-white shadow-sm' : 'bg-white border-[#E8E6E1] text-[#0F172A] hover:border-[#0F172A]/40'}`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Colors */}
                  {selectedProduct.colors?.length > 0 && (
                    <div className="flex flex-col gap-2.5">
                      <span className="font-[Syne] font-bold text-xs uppercase tracking-wider text-[#0F172A]">Select Color</span>
                      <div className="flex flex-wrap gap-2.5">
                        {selectedProduct.colors.map(color => (
                          <button
                            key={color}
                            onClick={() => setSelectedColor(color)}
                            className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center transition-all ${selectedColor === color ? 'border-[#0F172A] scale-110 shadow-sm' : 'border-transparent'}`}
                          >
                            <div className="w-7 h-7 rounded-md border border-[#E8E6E1]" style={{ backgroundColor: color }} />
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
                </div>
              </div>
              
              {/* Sticky Action Footer */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-[#E8E6E1] flex gap-2.5 shadow-lg">
                <button
                  onClick={() => addToCart(selectedProduct, quantity, selectedSize, selectedColor)}
                  disabled={selectedProduct.stock === 0}
                  className="flex-1 h-12 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-xs uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 border border-[#0F172A] bg-white text-[#0F172A] hover:bg-[#F4EAE1]"
                >
                  <ShoppingCart size={16} /> Add to Cart
                </button>
                <button 
                  onClick={() => startDirectBuy(selectedProduct)}
                  disabled={selectedProduct.stock === 0}
                  className="flex-[1.4] h-12 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-xs uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 shadow-md"
                  style={{ backgroundColor: buttonColor, color: buttonTextColor }}
                >
                  Buy Now <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Slide-Over Cart Drawer ── */}
      <AnimatePresence>
        {showCartDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCartDrawer(false)}
              className="fixed inset-0 bg-black/50 z-[250] backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[260] shadow-2xl flex flex-col border-l border-[#E8E6E1]"
            >
              {/* Cart Header */}
              <div className="p-5 border-b border-[#E8E6E1] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart size={20} className="text-[#0F172A]" />
                  <h2 className="font-[Syne] font-extrabold text-lg text-[#0F172A]">Shopping Bag</h2>
                  <span className="text-xs bg-[#1E1B4B]/10 font-bold px-2 py-0.5 rounded-full text-[#1E1B4B]">
                    {totalCartCount}
                  </span>
                </div>
                <button onClick={() => setShowCartDrawer(false)} className="w-10 h-10 rounded-lg hover:bg-[#F4EAE1] flex items-center justify-center text-[#0F172A]">
                  <X size={20} />
                </button>
              </div>

              {/* Cart Item List */}
              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 no-scrollbar">
                {cartItems.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                    <ShoppingCart size={48} className="text-[#E8E6E1] mb-4" />
                    <h3 className="font-[Syne] font-bold text-base text-[#0F172A] mb-1">Your cart is empty</h3>
                    <p className="text-xs text-[#64748b]">Browse the catalog and add your favorite items.</p>
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div key={item.id} className="flex gap-3 p-3.5 rounded-lg border border-[#E8E6E1] bg-[#FDFBF7] relative">
                      <div className="w-20 h-24 rounded-md overflow-hidden bg-white border border-[#E8E6E1] shrink-0">
                        {item.product.images?.[0] ? (
                          <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={24} className="text-[#94A3B8]" /></div>
                        )}
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="font-semibold text-sm text-[#0F172A] line-clamp-1">{item.product.name}</h4>
                          <div className="flex items-center gap-2 text-xs text-[#64748b] mt-0.5">
                            {item.size && <span>Size: {item.size}</span>}
                            {item.color && <span>Color: {item.color}</span>}
                          </div>
                          <p className="font-[JetBrains_Mono] font-extrabold text-sm text-[#0F172A] mt-1">
                            ₹{item.price}
                          </p>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-[#E8E6E1] rounded-md bg-white">
                            <button onClick={() => updateCartQty(item.id, -1)} className="w-7 h-7 flex items-center justify-center text-[#0F172A] hover:bg-[#F4EAE1]"><Minus size={12} /></button>
                            <span className="w-7 text-center font-[JetBrains_Mono] text-xs font-bold">{item.quantity}</span>
                            <button onClick={() => updateCartQty(item.id, 1)} className="w-7 h-7 flex items-center justify-center text-[#0F172A] hover:bg-[#F4EAE1]"><Plus size={12} /></button>
                          </div>
                          <button onClick={() => removeCartItem(item.id)} className="text-[#94A3B8] hover:text-red-500 p-1">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Cart Footer */}
              {cartItems.length > 0 && (
                <div className="p-5 border-t border-[#E8E6E1] bg-white flex flex-col gap-3">
                  <div className="flex items-center justify-between text-sm font-semibold text-[#0F172A]">
                    <span>Subtotal:</span>
                    <span className="font-[JetBrains_Mono] font-extrabold text-base">₹{totalCartAmount}</span>
                  </div>
                  <button
                    onClick={startCartCheckout}
                    className="w-full h-12 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md"
                    style={{ backgroundColor: buttonColor, color: buttonTextColor }}
                  >
                    Proceed to Checkout <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Slide-Over Wishlist Drawer ── */}
      <AnimatePresence>
        {showWishlistDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowWishlistDrawer(false)}
              className="fixed inset-0 bg-black/50 z-[250] backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[260] shadow-2xl flex flex-col border-l border-[#E8E6E1]"
            >
              {/* Wishlist Header */}
              <div className="p-5 border-b border-[#E8E6E1] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart size={20} className="fill-red-500 text-red-500" />
                  <h2 className="font-[Syne] font-extrabold text-lg text-[#0F172A]">Wishlist</h2>
                  <span className="text-xs bg-red-100 font-bold px-2 py-0.5 rounded-full text-red-700">
                    {wishlistProducts.length}
                  </span>
                </div>
                <button onClick={() => setShowWishlistDrawer(false)} className="w-10 h-10 rounded-lg hover:bg-[#F4EAE1] flex items-center justify-center text-[#0F172A]">
                  <X size={20} />
                </button>
              </div>

              {/* Wishlist Items */}
              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 no-scrollbar">
                {wishlistProducts.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                    <Heart size={48} className="text-[#E8E6E1] mb-4" />
                    <h3 className="font-[Syne] font-bold text-base text-[#0F172A] mb-1">Your wishlist is empty</h3>
                    <p className="text-xs text-[#64748b]">Save items you love by tapping the heart icon on any card.</p>
                  </div>
                ) : (
                  wishlistProducts.map((product) => (
                    <div key={product.id} className="flex gap-3 p-3.5 rounded-lg border border-[#E8E6E1] bg-[#FDFBF7] items-center">
                      <div className="w-16 h-20 rounded-md overflow-hidden bg-white border border-[#E8E6E1] shrink-0">
                        {product.images?.[0] ? (
                          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={20} className="text-[#94A3B8]" /></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm text-[#0F172A] line-clamp-1">{product.name}</h4>
                        <p className="font-[JetBrains_Mono] font-extrabold text-sm text-[#0F172A] mt-0.5">
                          ₹{product.discountPrice || product.price}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => {
                              addToCart(product, 1, product.sizes?.[0], product.colors?.[0]);
                              toggleWishlist(product.id);
                            }}
                            className="px-3 py-1.5 rounded-md bg-[#0F172A] text-white text-xs font-bold flex items-center gap-1 active:scale-95"
                          >
                            <ShoppingCart size={12} /> Add to Bag
                          </button>
                          <button
                            onClick={() => toggleWishlist(product.id)}
                            className="p-1.5 text-[#94A3B8] hover:text-red-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Unified Checkout Modal (UPI + COD Flow) ── */}
      <AnimatePresence>
        {showCheckout && checkoutItems.length > 0 && (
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
              {/* Modal Header */}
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
                    className="w-10 h-10 rounded-lg hover:bg-[#E8E6E1] flex items-center justify-center text-[#0F172A] transition-colors"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>

              {/* Modal Body */}
              <div className="p-5 overflow-y-auto no-scrollbar">
                
                {/* ── STEP 1: Customer Details ── */}
                {checkoutStep === 1 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col gap-4">
                    
                    {/* Order Summary Pill */}
                    <div className="p-3.5 rounded-lg border border-[#E8E6E1] bg-[#FDFBF7] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-md overflow-hidden bg-white border border-[#E8E6E1] shrink-0">
                          {checkoutItems[0]?.product.images?.[0] ? (
                            <img src={checkoutItems[0].product.images[0]} alt="thumb" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={18} className="text-[#94A3B8]" /></div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-xs text-[#0F172A] line-clamp-1">
                            {checkoutItems.length === 1 ? checkoutItems[0].product.name : `${checkoutItems[0].product.name} + ${checkoutItems.length - 1} more`}
                          </p>
                          <p className="text-[11px] text-[#64748b]">Total {checkoutItems.reduce((s, i) => s + i.quantity, 0)} items</p>
                        </div>
                      </div>
                      <span className="font-[JetBrains_Mono] font-extrabold text-sm text-[#0F172A]">
                        ₹{checkoutTotalAmount}
                      </span>
                    </div>

                    {/* Inputs */}
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#1E1B4B] uppercase tracking-wider mb-1">Your Full Name *</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Rahul Sharma" 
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
                          toast.error('Please enter name, phone, and delivery address');
                          return;
                        }
                        setCheckoutStep(2);
                      }} 
                      className="w-full h-12 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-md mt-2" 
                      style={{ backgroundColor: buttonColor, color: buttonTextColor }}
                    >
                      Continue to Payment <ArrowRight size={16} />
                    </button>
                  </motion.div>
                )}

                {/* ── STEP 2: Payment Method & Execution ── */}
                {checkoutStep === 2 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col gap-5">
                    
                    {/* Payment Method Choice */}
                    <div>
                      <span className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-2.5">
                        Select Payment Method
                      </span>
                      <div className="grid grid-cols-1 gap-2.5">
                        
                        {/* Option 1: Cash on Delivery (COD) */}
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
                                Place order immediately without upfront payment. Pay in cash when package arrives.
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Option 2: Instant UPI Payment */}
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
                                Pay instantly via Google Pay, PhonePe, Paytm, BHIM with zero transaction fees.
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Fallback if merchant has neither */}
                        {!hasCod && !hasUpi && (
                          <div className="p-4 rounded-lg border border-[#E8E6E1] bg-[#FDFBF7] text-xs text-[#64748b]">
                            Order details will be sent directly to the seller on WhatsApp for confirmation.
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
                            ₹{checkoutTotalAmount}
                          </span>
                        </div>

                        {/* Direct 1-Tap UPI Intent Link (Opens GPay, PhonePe, Paytm, BHIM) */}
                        <a
                          href={`upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${checkoutTotalAmount}&cu=INR&tn=Order`}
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

                    {/* Actions */}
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
                        <ChevronLeft size={16} /> Back to details
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 3: Order Placed Success ── */}
                {checkoutStep === 3 && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center text-center py-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-[#059669] mb-4">
                      <CheckCircle2 size={36} />
                    </div>

                    <h3 className="font-[Syne] font-extrabold text-xl text-[#0F172A] mb-1">
                      {paymentMethod === 'cod' ? 'Order Placed with COD!' : 'Order Placed Successfully!'}
                    </h3>
                    <p className="text-xs text-[#64748b] max-w-xs leading-relaxed mb-6 font-medium">
                      Your order for <span className="font-bold text-[#0F172A]">₹{checkoutTotalAmount}</span> has been registered. Connect with the merchant on WhatsApp for live tracking and confirmation.
                    </p>

                    <button
                      onClick={sendWhatsAppOrderNotification}
                      className="w-full h-12 rounded-lg bg-[#25D366] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:scale-102 active:scale-95 transition-all"
                    >
                      <MessageCircle size={18} /> Open & Confirm on WhatsApp
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── "Powered by Instant Store" Footer Badge ── */}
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
