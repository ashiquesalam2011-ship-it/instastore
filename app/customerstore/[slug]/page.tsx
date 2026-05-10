'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getStoreBySlug, getProducts, StoreData, ProductData, createOrder } from '@/lib/store-operations';
import {
  ShoppingBag, MessageCircle, X, Star, ChevronLeft, ChevronRight,
  Phone, Mail, MapPin, Heart, Share2, ExternalLink, Loader2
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
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#f8f9fa' }}>
        <div className="w-10 h-10 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <ShoppingBag size={48} className="mx-auto text-gray-400 mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Store Not Found</h1>
          <p className="text-gray-500">This store does not exist or has been removed.</p>
        </div>
      </div>
    );
  }

  const primaryColor = store.primaryColor || '#6366f1';
  const secondaryColor = store.secondaryColor || '#8b5cf6';
  const buttonColor = store.buttonColor || '#6366f1';
  const bgColor = store.backgroundColor || '#ffffff';
  const fontFamily = store.fontFamily || 'Inter';
  const isDark = bgColor.toLowerCase() !== '#ffffff' && !bgColor.toLowerCase().startsWith('#f');
  const textColor = isDark ? '#ffffff' : '#1a1a2e';
  const subtextColor = isDark ? '#a0aec0' : '#64748b';
  const cardBg = isDark ? 'rgba(255,255,255,0.06)' : '#ffffff';
  const cardBorder = isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0';

  const featuredProducts = products.filter(p => p.featured);
  const allProducts = products;

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: bgColor, fontFamily, color: textColor }}
    >
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: cardBg,
            color: textColor,
            border: `1px solid ${cardBorder}`,
            borderRadius: '12px',
          },
        }}
      />

      {/* ── Header ── */}
      <header
        className="relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.3) 0%, transparent 50%)',
          }} />
        </div>
        <div className="relative z-10 max-w-lg mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {store.logo ? (
                <img src={store.logo} alt={store.name} className="w-12 h-12 rounded-full object-cover border-2 border-white/30 shadow-lg" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                  <ShoppingBag size={22} className="text-white" />
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold text-white">{store.name}</h1>
                {store.tagline && <p className="text-sm text-white/75">{store.tagline}</p>}
              </div>
            </div>
            <button
              onClick={shareStore}
              className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 transition-colors"
            >
              <Share2 size={16} className="text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Banner ── */}
      {store.showBanner && store.banner && (
        <div className="max-w-lg mx-auto px-4 -mt-2">
          <img
            src={store.banner}
            alt="Banner"
            className="w-full h-40 sm:h-48 object-cover rounded-2xl shadow-lg"
          />
        </div>
      )}

      {/* ── Featured Products ── */}
      {featuredProducts.length > 0 && (
        <section className="max-w-lg mx-auto px-4 py-6">
          <div className="flex items-center gap-2 mb-4">
            <Star size={16} style={{ color: primaryColor }} className="fill-current" />
            <h2 className="text-lg font-bold">Featured</h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 snap-x">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => { setSelectedProduct(product); setSelectedImageIndex(0); }}
                className="snap-start shrink-0 w-48 rounded-2xl overflow-hidden cursor-pointer transition-transform hover:scale-[1.02]"
                style={{ background: cardBg, border: `1px solid ${cardBorder}`, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}
              >
                <div className="h-48 bg-gray-100 relative">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag size={24} className="text-gray-300" />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm truncate">{product.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-bold text-sm" style={{ color: primaryColor }}>
                      ₹{product.discountPrice || product.price}
                    </span>
                    {product.discountPrice > 0 && product.discountPrice < product.price && (
                      <span className="text-xs line-through" style={{ color: subtextColor }}>
                        ₹{product.price}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── All Products ── */}
      <section className="max-w-lg mx-auto px-4 py-6">
        <h2 className="text-lg font-bold mb-4">All Products</h2>
        {allProducts.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingBag size={32} style={{ color: subtextColor }} className="mx-auto mb-3" />
            <p style={{ color: subtextColor }}>No products yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {allProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => { setSelectedProduct(product); setSelectedImageIndex(0); }}
                className="rounded-2xl overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1"
                style={{ background: cardBg, border: `1px solid ${cardBorder}`, boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
              >
                <div className="aspect-square bg-gray-100 relative overflow-hidden">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag size={24} className="text-gray-300" />
                    </div>
                  )}
                  {product.discountPrice > 0 && product.discountPrice < product.price && (
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-bold text-white" style={{ backgroundColor: '#ef4444' }}>
                      {Math.round((1 - product.discountPrice / product.price) * 100)}% OFF
                    </div>
                  )}
                  <button
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center"
                    onClick={(e) => { e.stopPropagation(); }}
                  >
                    <Heart size={14} className="text-gray-400" />
                  </button>
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm truncate">{product.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-bold" style={{ color: primaryColor }}>
                      ₹{product.discountPrice || product.price}
                    </span>
                    {product.discountPrice > 0 && product.discountPrice < product.price && (
                      <span className="text-xs line-through" style={{ color: subtextColor }}>
                        ₹{product.price}
                      </span>
                    )}
                  </div>
                  {product.colors?.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {product.colors.slice(0, 4).map((color, i) => (
                        <div key={i} className="w-4 h-4 rounded-full border border-gray-200" style={{ backgroundColor: color }} />
                      ))}
                      {product.colors.length > 4 && (
                        <span className="text-[10px] ml-1" style={{ color: subtextColor }}>+{product.colors.length - 4}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Contact Section ── */}
      {(store.whatsapp || store.email || store.address) && (
        <section className="max-w-lg mx-auto px-4 py-6 border-t" style={{ borderColor: cardBorder }}>
          <h2 className="text-lg font-bold mb-4">Contact</h2>
          <div className="space-y-3">
            {store.whatsapp && (
              <a
                href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                style={{ background: `${primaryColor}10` }}
              >
                <Phone size={16} style={{ color: primaryColor }} />
                <span className="text-sm">{store.whatsapp}</span>
              </a>
            )}
            {store.email && (
              <a
                href={`mailto:${store.email}`}
                className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                style={{ background: `${primaryColor}10` }}
              >
                <Mail size={16} style={{ color: primaryColor }} />
                <span className="text-sm">{store.email}</span>
              </a>
            )}
            {store.address && (
              <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: `${primaryColor}10` }}>
                <MapPin size={16} style={{ color: primaryColor }} />
                <span className="text-sm">{store.address}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Footer ── */}
      <footer className="text-center py-6 border-t" style={{ borderColor: cardBorder }}>
        <p className="text-xs" style={{ color: subtextColor }}>
          Powered by <span className="font-semibold" style={{ color: primaryColor }}>Instant Store</span>
        </p>
      </footer>

      {/* ── WhatsApp Floating Button ── */}
      {store.showWhatsappButton && store.whatsapp && (
        <a
          href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-green-500 flex items-center justify-center shadow-2xl z-40 hover:scale-110 transition-transform"
          style={{ boxShadow: '0 4px 20px rgba(37, 211, 102, 0.4)' }}
        >
          <MessageCircle size={24} className="text-white" />
        </a>
      )}

      {/* ── Product Detail Modal ── */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center" onClick={() => setSelectedProduct(null)}>
          <div
            className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl"
            style={{ background: bgColor }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image Gallery */}
            <div className="relative aspect-square bg-gray-100">
              {selectedProduct.images?.length > 0 ? (
                <img
                  src={selectedProduct.images[selectedImageIndex]}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag size={48} className="text-gray-300" />
                </div>
              )}
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/40 flex items-center justify-center text-white"
              >
                <X size={18} />
              </button>
              {selectedProduct.images?.length > 1 && (
                <>
                  <button
                    onClick={() => setSelectedImageIndex(i => Math.max(0, i - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 flex items-center justify-center text-white"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => setSelectedImageIndex(i => Math.min(selectedProduct.images.length - 1, i + 1))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 flex items-center justify-center text-white"
                  >
                    <ChevronRight size={16} />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {selectedProduct.images.map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${i === selectedImageIndex ? 'bg-white' : 'bg-white/40'}`}
                        onClick={() => setSelectedImageIndex(i)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Product Info */}
            <div className="p-5">
              <h2 className="text-xl font-bold mb-2">{selectedProduct.name}</h2>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl font-bold" style={{ color: primaryColor }}>
                  ₹{selectedProduct.discountPrice || selectedProduct.price}
                </span>
                {selectedProduct.discountPrice > 0 && selectedProduct.discountPrice < selectedProduct.price && (
                  <>
                    <span className="text-lg line-through" style={{ color: subtextColor }}>₹{selectedProduct.price}</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold text-white bg-red-500">
                      {Math.round((1 - selectedProduct.discountPrice / selectedProduct.price) * 100)}% OFF
                    </span>
                  </>
                )}
              </div>

              {selectedProduct.description && (
                <p className="text-sm leading-relaxed mb-4" style={{ color: subtextColor }}>
                  {selectedProduct.description}
                </p>
              )}

              {/* Colors */}
              {selectedProduct.colors?.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-semibold mb-2">Colors</p>
                  <div className="flex gap-2">
                    {selectedProduct.colors.map((color, i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-gray-200 cursor-pointer hover:scale-110 transition-transform" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {selectedProduct.sizes?.length > 0 && (
                <div className="mb-6">
                  <p className="text-sm font-semibold mb-2">Sizes</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.sizes.map((size, i) => (
                      <button
                        key={i}
                        className="px-4 py-2 rounded-xl text-sm font-medium border transition-colors"
                        style={{ borderColor: cardBorder }}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => handleWhatsAppBuy(selectedProduct)}
                  className="flex-1 py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
                  style={{ backgroundColor: '#25D366' }}
                >
                  <MessageCircle size={18} />
                  Buy on WhatsApp
                </button>
                {ownerPlan === 'pro' && (
                  <button
                    onClick={() => handleBuyNow(selectedProduct)}
                    className="flex-1 py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
                    style={{ backgroundColor: buttonColor }}
                  >
                    <ShoppingBag size={18} />
                    Buy Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Checkout Modal ── */}
      {showCheckout && checkoutProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center" onClick={() => setShowCheckout(false)}>
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-6"
            style={{ background: bgColor }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Checkout</h2>
              <button onClick={() => setShowCheckout(false)} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: `${primaryColor}15` }}>
                <X size={16} />
              </button>
            </div>

            {/* Order Summary */}
            <div className="p-4 rounded-2xl mb-6" style={{ background: `${primaryColor}08`, border: `1px solid ${primaryColor}20` }}>
              <div className="flex items-center gap-3">
                {checkoutProduct.images?.[0] && (
                  <img src={checkoutProduct.images[0]} alt="" className="w-16 h-16 rounded-xl object-cover" />
                )}
                <div>
                  <p className="font-semibold">{checkoutProduct.name}</p>
                  <p className="font-bold" style={{ color: primaryColor }}>
                    ₹{checkoutProduct.discountPrice || checkoutProduct.price}
                  </p>
                </div>
              </div>
            </div>

            {/* Checkout Form */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={checkoutForm.name}
                  onChange={(e) => setCheckoutForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: cardBorder, background: cardBg, color: textColor }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  value={checkoutForm.phone}
                  onChange={(e) => setCheckoutForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: cardBorder, background: cardBg, color: textColor }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Delivery Address</label>
                <textarea
                  value={checkoutForm.address}
                  onChange={(e) => setCheckoutForm(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Full address with pincode"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all resize-none"
                  style={{ borderColor: cardBorder, background: cardBg, color: textColor }}
                />
              </div>

              {/* UPI Payment */}
              {store.upiId && (
                <div className="p-4 rounded-2xl text-center" style={{ background: `${primaryColor}08`, border: `1px solid ${primaryColor}20` }}>
                  <p className="text-sm font-semibold mb-3">Pay via UPI</p>
                  <div className="w-32 h-32 rounded-xl bg-white p-2 mx-auto mb-2">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${store.upiId}&pn=${encodeURIComponent(store.name)}&am=${checkoutProduct.discountPrice || checkoutProduct.price}`}
                      alt="UPI QR"
                      className="w-full h-full"
                    />
                  </div>
                  <p className="text-xs" style={{ color: subtextColor }}>Scan to pay ₹{checkoutProduct.discountPrice || checkoutProduct.price}</p>
                </div>
              )}

              <button
                onClick={handleCheckout}
                className="w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: buttonColor }}
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <>
                    <ExternalLink size={18} />
                    Place Order • ₹{checkoutProduct.discountPrice || checkoutProduct.price}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
