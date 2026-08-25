'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { StoreData, ProductData, createOrder } from '@/lib/store-operations';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import {
  ShoppingBag, X, MessageCircle, ArrowRight, Check,
  ChevronLeft, ShieldCheck, Mail, MapPin, Share2, Loader2, Sparkles, Plus, Minus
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

interface StorefrontClientProps {
  store: StoreData;
  products: ProductData[];
  ownerPlan: string;
}

export default function StorefrontClient({ store, products, ownerPlan }: StorefrontClientProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<ProductData | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutProduct, setCheckoutProduct] = useState<ProductData | null>(null);
  const [checkoutForm, setCheckoutForm] = useState({ name: '', phone: '', address: '' });
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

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
    if (selectedCategory === 'All') return products;
    return products.filter(p => (p as any).category === selectedCategory);
  }, [products, selectedCategory]);

  const primaryColor = store.primaryColor || '#1E1B4B';
  const buttonColor = store.buttonColor || primaryColor;
  const buttonTextColor = getContrastColor(buttonColor);
  const bgColor = store.backgroundColor || '#FDFBF7';
  const textColor = getContrastColor(bgColor);

  const handleWhatsAppBuy = (product: ProductData) => {
    if (!store.whatsapp) {
      toast.error('WhatsApp not configured');
      return;
    }
    const price = product.discountPrice || product.price;
    const message = encodeURIComponent(
      `Hi! I'm interested in buying *${product.name}* (Qty: ${quantity}, ${selectedSize ? `Size: ${selectedSize}, ` : ''}${selectedColor ? `Color: ${selectedColor}, ` : ''}₹${price * quantity}) from ${store.name}.`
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
    if (!checkoutProduct) return;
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
        amount: (checkoutProduct.discountPrice || checkoutProduct.price) * quantity,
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
          title: store.name,
          text: store.description,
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

  const closeProductModal = () => {
    setSelectedProduct(null);
    setQuantity(1);
    setSelectedSize('');
    setSelectedColor('');
  };

  return (
    <div 
      className="min-h-screen bg-[#FDFBF7] text-[#0F172A] pb-24"
      style={{ '--store-bg': bgColor, '--store-text': textColor } as any}
    >
      <Toaster position="top-center" />
      
      {/* Header */}
      <header 
        className="sticky top-0 z-40 border-b border-[#E8E6E1] px-4 py-4 md:px-8 transition-colors"
        style={{ backgroundColor: bgColor, color: textColor }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            {store.logo ? (
              <img src={store.logo} alt={store.name} className="w-12 h-12 object-cover rounded-lg border border-[#E8E6E1] bg-white shadow-sm" />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-white border border-[#E8E6E1] flex items-center justify-center shadow-sm">
                <ShoppingBag size={20} className="text-[#0F172A]" />
              </div>
            )}
            <div className="flex flex-col">
              <h1 className="font-[Syne] font-extrabold text-xl leading-tight" style={{ color: textColor }}>{store.name}</h1>
              {store.tagline && <p className="font-[Plus_Jakarta_Sans] text-sm opacity-80" style={{ color: textColor }}>{store.tagline}</p>}
            </div>
          </div>
          <button 
            onClick={handleShare}
            className="w-11 h-11 rounded-lg border border-[#E8E6E1] bg-white/50 flex items-center justify-center hover:bg-white transition-colors active:scale-95 shadow-sm text-[#0F172A]"
          >
            <Share2 size={18} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-8">
        {/* Category Pills */}
        <div className="flex overflow-x-auto no-scrollbar gap-3 mb-8 pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="min-w-fit h-11 px-6 rounded-full font-[Plus_Jakarta_Sans] text-sm font-medium transition-all active:scale-95 flex items-center justify-center border"
              style={{
                backgroundColor: selectedCategory === cat ? buttonColor : 'transparent',
                color: selectedCategory === cat ? buttonTextColor : textColor,
                borderColor: selectedCategory === cat ? buttonColor : '#E8E6E1',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center">
            <ShoppingBag size={48} className="text-[#E8E6E1] mb-4" />
            <p className="font-[Plus_Jakarta_Sans] text-[#0F172A] opacity-60">No products found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 lg:gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => {
                  setSelectedProduct(product);
                  setSelectedImageIndex(0);
                  setSelectedSize(product.sizes?.[0] || '');
                  setSelectedColor(product.colors?.[0] || '');
                  setQuantity(1);
                }}
                className="group cursor-pointer flex flex-col gap-3 rounded-lg hover:-translate-y-0.5 transition-transform"
              >
                <div className="relative aspect-[4/5] rounded-lg overflow-hidden border border-[#E8E6E1] bg-white shadow-sm group-hover:shadow-md transition-shadow">
                  {product.images?.[0] ? (
                    <img 
                      src={product.images[0]} 
                      alt={product.name} 
                      loading="lazy"
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#F4EAE1]">
                      <ShoppingBag size={32} className="text-[#0F172A]/20" />
                    </div>
                  )}
                  
                  {product.stock === 0 && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-10">
                      <span className="font-[Syne] font-extrabold text-[#0F172A] bg-white px-4 py-2 rounded-lg border border-[#E8E6E1] shadow-sm uppercase tracking-wide text-xs">Out of Stock</span>
                    </div>
                  )}

                  {product.discountPrice > 0 && product.discountPrice < product.price && (
                    <div className="absolute top-3 right-3 px-2 py-1 rounded-lg text-xs font-[Syne] font-bold text-white bg-[#059669] shadow-sm uppercase">
                      {Math.round((1 - product.discountPrice / product.price) * 100)}% Off
                    </div>
                  )}
                </div>
                
                <div className="flex flex-col gap-1 px-1">
                  <h3 className="font-[Plus_Jakarta_Sans] font-semibold text-sm text-[#0F172A] line-clamp-1">{product.name}</h3>
                  <div className="flex items-center gap-2">
                    <p className="font-[JetBrains_Mono] font-bold text-sm" style={{ color: buttonColor }}>
                      ₹{product.discountPrice || product.price}
                    </p>
                    {product.discountPrice > 0 && (
                      <p className="font-[JetBrains_Mono] text-xs line-through text-[#0F172A]/40">₹{product.price}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Floating WhatsApp Button */}
      {store.showWhatsappButton && store.whatsapp && (
        <a
          href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#25D366] flex items-center justify-center shadow-md z-[100] hover:scale-105 active:scale-95 transition-transform"
        >
          <MessageCircle size={28} className="text-white" />
        </a>
      )}

      {/* Product Bottom Sheet */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeProductModal}
              className="fixed inset-0 bg-black/40 z-[200] backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              drag="y"
              dragConstraints={{ top: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, { offset, velocity }) => {
                if (offset.y > 100 || velocity.y > 500) closeProductModal();
              }}
              className="fixed bottom-0 left-0 right-0 z-[210] bg-white rounded-t-2xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] flex flex-col md:left-auto md:right-0 md:top-0 md:bottom-0 md:w-[480px] md:rounded-l-2xl md:rounded-tr-none h-[85vh] md:h-full border-t md:border-t-0 md:border-l border-[#E8E6E1]"
            >
              <div className="w-full flex justify-center py-4 md:hidden cursor-grab active:cursor-grabbing">
                <div className="w-10 h-1 rounded-full bg-[#E8E6E1]" />
              </div>
              
              <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
                <div className="w-full aspect-[4/5] md:aspect-square bg-[#F4EAE1] relative">
                  {selectedProduct.images?.[selectedImageIndex] ? (
                    <img src={selectedProduct.images[selectedImageIndex]} alt={selectedProduct.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={64} className="text-[#0F172A]/10" /></div>
                  )}
                  {selectedProduct.images?.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 p-2 rounded-lg bg-white/80 backdrop-blur-md border border-[#E8E6E1] shadow-sm">
                      {selectedProduct.images.map((_, i) => (
                        <button key={i} onClick={() => setSelectedImageIndex(i)} className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all ${i === selectedImageIndex ? 'border-[#1E1B4B] bg-[#1E1B4B] text-white' : 'border-[#E8E6E1] bg-white text-[#0F172A]'}`}>
                          <span className="font-[JetBrains_Mono] text-xs font-bold">{i + 1}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <button onClick={closeProductModal} className="absolute top-4 right-4 w-11 h-11 rounded-lg bg-white/80 backdrop-blur-md border border-[#E8E6E1] flex items-center justify-center shadow-sm text-[#0F172A] hover:bg-white hidden md:flex">
                    <X size={20} />
                  </button>
                </div>
                
                <div className="p-6 md:p-8 flex flex-col gap-6">
                  <div>
                    <h2 className="font-[Syne] font-extrabold text-2xl text-[#0F172A] mb-2">{selectedProduct.name}</h2>
                    <div className="flex items-end gap-3">
                      <span className="font-[JetBrains_Mono] text-2xl font-bold" style={{ color: buttonColor }}>₹{selectedProduct.discountPrice || selectedProduct.price}</span>
                      {selectedProduct.discountPrice > 0 && <span className="font-[JetBrains_Mono] text-sm line-through text-[#0F172A]/40 mb-1">₹{selectedProduct.price}</span>}
                    </div>
                  </div>

                  {selectedProduct.description && (
                    <div className="font-[Plus_Jakarta_Sans] text-sm text-[#0F172A]/70 leading-relaxed">
                      {selectedProduct.description}
                    </div>
                  )}

                  {selectedProduct.sizes?.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <span className="font-[Syne] font-bold text-sm text-[#0F172A]">Size</span>
                      <div className="flex flex-wrap gap-2">
                        {selectedProduct.sizes.map(size => (
                          <button
                            key={size}
                            onClick={() => setSelectedSize(size)}
                            className={`min-w-[44px] h-11 px-4 rounded-lg border font-[Plus_Jakarta_Sans] font-semibold text-sm transition-colors ${selectedSize === size ? 'bg-[#0F172A] border-[#0F172A] text-white' : 'bg-white border-[#E8E6E1] text-[#0F172A] hover:border-[#0F172A]/30'}`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedProduct.colors?.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <span className="font-[Syne] font-bold text-sm text-[#0F172A]">Color</span>
                      <div className="flex flex-wrap gap-3">
                        {selectedProduct.colors.map(color => (
                          <button
                            key={color}
                            onClick={() => setSelectedColor(color)}
                            className={`w-11 h-11 rounded-lg border-2 flex items-center justify-center transition-all ${selectedColor === color ? 'border-[#0F172A]' : 'border-transparent'}`}
                          >
                            <div className="w-8 h-8 rounded-lg border border-[#E8E6E1] shadow-sm" style={{ backgroundColor: color }} />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex flex-col gap-3">
                    <span className="font-[Syne] font-bold text-sm text-[#0F172A]">Quantity</span>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border border-[#E8E6E1] rounded-lg bg-white shadow-sm overflow-hidden">
                        <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-12 h-12 flex items-center justify-center text-[#0F172A] hover:bg-[#F4EAE1] transition-colors"><Minus size={18} /></button>
                        <span className="w-12 text-center font-[JetBrains_Mono] font-bold text-[#0F172A]">{quantity}</span>
                        <button onClick={() => setQuantity(quantity + 1)} className="w-12 h-12 flex items-center justify-center text-[#0F172A] hover:bg-[#F4EAE1] transition-colors"><Plus size={18} /></button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-[#E8E6E1] flex gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                {ownerPlan === 'pro' && (
                  <button 
                    onClick={() => handleBuyNow(selectedProduct)}
                    disabled={selectedProduct.stock === 0}
                    className="flex-1 h-12 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-sm transition-transform active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 border border-[#E8E6E1] bg-white text-[#0F172A] hover:bg-[#F4EAE1]"
                  >
                    Direct Buy
                  </button>
                )}
                <button 
                  onClick={() => handleWhatsAppBuy(selectedProduct)}
                  disabled={selectedProduct.stock === 0}
                  className="flex-[2] h-12 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-sm transition-transform active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 shadow-sm"
                  style={{ backgroundColor: buttonColor, color: buttonTextColor }}
                >
                  <MessageCircle size={18} /> {selectedProduct.stock === 0 ? 'Out of Stock' : 'Order via WhatsApp'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence>
        {showCheckout && checkoutProduct && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCheckout(false)}
              className="fixed inset-0 bg-black/40 z-[300] backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-[10vh] md:top-1/2 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-xl bg-white rounded-lg shadow-xl z-[310] overflow-hidden flex flex-col max-h-[80vh] border border-[#E8E6E1]"
            >
              <div className="flex items-center justify-between p-4 md:p-6 border-b border-[#E8E6E1]">
                <h2 className="font-[Syne] font-extrabold text-xl text-[#0F172A]">Checkout</h2>
                <button onClick={() => setShowCheckout(false)} className="w-11 h-11 rounded-lg hover:bg-[#F4EAE1] flex items-center justify-center transition-colors text-[#0F172A]">
                  <X size={20} />
                </button>
              </div>

              <div className="p-4 md:p-6 overflow-y-auto">
                {checkoutStep === 1 ? (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col gap-6">
                    <div className="flex items-center gap-4 p-4 rounded-lg border border-[#E8E6E1] bg-[#FDFBF7]">
                      {checkoutProduct.images?.[0] ? (
                        <img src={checkoutProduct.images[0]} alt={checkoutProduct.name} className="w-16 h-16 rounded-lg object-cover border border-[#E8E6E1]" />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-white border border-[#E8E6E1] flex items-center justify-center"><ShoppingBag size={24} className="text-[#0F172A]/20" /></div>
                      )}
                      <div>
                        <h3 className="font-[Plus_Jakarta_Sans] font-semibold text-[#0F172A]">{checkoutProduct.name}</h3>
                        <div className="font-[JetBrains_Mono] font-bold text-[#0F172A]">₹{checkoutProduct.discountPrice || checkoutProduct.price} × {quantity}</div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4">
                      <input type="text" placeholder="Full Name" value={checkoutForm.name} onChange={e => setCheckoutForm({...checkoutForm, name: e.target.value})} className="w-full h-12 px-4 rounded-lg border border-[#E8E6E1] bg-white font-[Plus_Jakarta_Sans] text-sm text-[#0F172A] focus:outline-none focus:border-[#1E1B4B] transition-colors placeholder:text-[#0F172A]/40" />
                      <input type="tel" placeholder="Phone Number" value={checkoutForm.phone} onChange={e => setCheckoutForm({...checkoutForm, phone: e.target.value})} className="w-full h-12 px-4 rounded-lg border border-[#E8E6E1] bg-white font-[Plus_Jakarta_Sans] text-sm text-[#0F172A] focus:outline-none focus:border-[#1E1B4B] transition-colors placeholder:text-[#0F172A]/40" />
                      <textarea placeholder="Delivery Address" value={checkoutForm.address} onChange={e => setCheckoutForm({...checkoutForm, address: e.target.value})} rows={3} className="w-full p-4 rounded-lg border border-[#E8E6E1] bg-white font-[Plus_Jakarta_Sans] text-sm text-[#0F172A] focus:outline-none focus:border-[#1E1B4B] transition-colors resize-none placeholder:text-[#0F172A]/40" />
                    </div>

                    <button onClick={() => setCheckoutStep(2)} className="w-full h-14 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-sm" style={{ backgroundColor: buttonColor, color: buttonTextColor }}>
                      Proceed to Payment <ArrowRight size={18} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-4 bg-[#FDFBF7] p-6 rounded-lg border border-[#E8E6E1]">
                      <div className="w-48 h-48 bg-white rounded-lg shadow-sm border border-[#E8E6E1] p-4 flex items-center justify-center">
                        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${(checkoutProduct.discountPrice || checkoutProduct.price) * quantity}`} alt="UPI QR Code" className="w-full h-full" />
                      </div>
                      <p className="font-[Syne] font-bold text-sm text-[#059669]">Scan to Pay ₹{(checkoutProduct.discountPrice || checkoutProduct.price) * quantity}</p>
                    </div>

                    <div className="flex flex-col gap-3">
                      <button onClick={handleCheckout} disabled={submitting} className="w-full h-14 rounded-lg font-[Plus_Jakarta_Sans] font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-sm disabled:opacity-70 disabled:active:scale-100" style={{ backgroundColor: buttonColor, color: buttonTextColor }}>
                        {submitting ? <Loader2 className="animate-spin" size={20} /> : <><ShieldCheck size={20} /> Confirm Order</>}
                      </button>
                      <button onClick={() => setCheckoutStep(1)} className="w-full h-12 rounded-lg font-[Plus_Jakarta_Sans] font-semibold text-sm text-[#0F172A] hover:bg-[#F4EAE1] flex items-center justify-center gap-2 transition-colors">
                        <ChevronLeft size={18} /> Back
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
