'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, ChevronDown, Check, ArrowRight, ShieldCheck, ShoppingCart, MessageSquare, CreditCard, Sparkles, Layout, Globe, TrendingUp } from 'lucide-react';

// ── NAVBAR CLIENT COMPONENT ──
export function Navbar() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm py-3' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Image 
            src="/instantstore logo.png" 
            alt="Instant Store Logo" 
            width={36} 
            height={36} 
            className="rounded-lg shadow-sm group-hover:scale-105 transition-transform"
          />
          <span className="text-xl font-bold tracking-tight text-slate-900">Instant Store</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {['Features', 'Dashboard', 'Pricing', 'FAQ'].map((item) => (
            <a 
              key={item} 
              href={`#${item.toLowerCase()}`} 
              className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
            >
              {item}
            </a>
          ))}
          <div className="w-px h-4 bg-slate-200" />
          <Link href="/login" className="text-sm font-semibold text-slate-700 hover:text-indigo-600 transition-colors">Login</Link>
          <Link href="/signup" className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-bold shadow-sm hover:bg-indigo-700 transition-all">
            Get Started
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-slate-700 p-2" onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileMenu && (
        <div className="md:hidden fixed inset-x-0 top-[64px] bg-white border-b border-slate-100 p-6 flex flex-col gap-4 shadow-lg animate-in slide-in-from-top duration-300 z-[100]">
          {['Features', 'Dashboard', 'Pricing', 'FAQ'].map((item) => (
            <a 
              key={item} 
              href={`#${item.toLowerCase()}`} 
              onClick={() => setMobileMenu(false)} 
              className="text-lg font-semibold text-slate-800 py-2 border-b border-slate-50"
            >
              {item}
            </a>
          ))}
          <div className="flex flex-col gap-3 mt-4">
            <Link href="/login" onClick={() => setMobileMenu(false)} className="text-center text-slate-700 font-semibold py-3 border border-slate-200 rounded-lg">Login</Link>
            <Link href="/signup" onClick={() => setMobileMenu(false)} className="text-center bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700">Create Account</Link>
          </div>
        </div>
      )}
    </nav>
  );
}

// ── HIGH-FIDELITY CSS MERCHANT DASHBOARD PREVIEW ──
export function DashboardPreview() {
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <div className="lg:col-span-8 w-full">
      <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden aspect-[16/10] flex flex-col">
        {/* Mock OS Bar */}
        <div className="h-8 bg-slate-50 border-b border-slate-100 flex items-center px-4 gap-2 shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
          <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
          <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
          <div className="mx-auto text-[10px] text-slate-400 font-mono">dashboard.instant-store.in/merchant</div>
        </div>

        {/* Dashboard Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <div className="w-48 border-r border-slate-100 bg-slate-50 p-4 flex flex-col gap-1 shrink-0 hidden sm:flex">
            <div className="flex items-center gap-2 px-3 py-2 mb-4">
              <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">AS</div>
              <span className="text-xs font-bold text-slate-800">Ashique Store</span>
            </div>
            {['Overview', 'Products', 'Design', 'Settings'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left ${activeTab === tab ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${activeTab === tab ? 'bg-indigo-600' : 'bg-transparent'}`} />
                {tab}
              </button>
            ))}
          </div>

          {/* Main Workspace */}
          <div className="flex-1 p-6 overflow-y-auto bg-slate-50/50 flex flex-col gap-6">
            {activeTab === 'Overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">Welcome Back, Ashique 👋</h3>
                  <p className="text-[10px] font-semibold text-slate-400">Here is your store activity for today.</p>
                </div>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { label: 'Total Orders', val: '24', change: '+12%' },
                    { label: 'Gross Revenue', val: '₹18,400', change: '+8%' },
                    { label: 'Store Visits', val: '1,420', change: '+18%' },
                    { label: 'Conversion', val: '2.4%', change: '+3%' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-3 border border-slate-100 rounded-xl shadow-sm">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="text-sm font-extrabold text-slate-800">{stat.val}</span>
                        <span className="text-[8px] font-extrabold text-emerald-600">{stat.change}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sales Chart Mock */}
                <div className="bg-white p-4 border border-slate-100 rounded-xl shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-800">Sales Overview</h4>
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Last 7 Days</span>
                  </div>
                  <div className="h-20 flex items-end gap-2 pt-2">
                    {[35, 45, 25, 65, 80, 55, 95].map((height, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                        <div className="w-full bg-indigo-100 group-hover:bg-indigo-600 rounded-t transition-all duration-300" style={{ height: `${height}%` }} />
                        <span className="text-[8px] font-bold text-slate-400">Day {i+1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Products' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-slate-800">Products (18)</h3>
                  <button className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700">Add Product</button>
                </div>
                <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                  {[
                    { name: 'Minimalist Leather Backpack', price: '₹4,999', stock: '12 in stock', status: 'Active' },
                    { name: 'Mechanical Gaming Keyboard', price: '₹7,499', stock: '8 in stock', status: 'Active' },
                    { name: 'Double-walled Water Bottle', price: '₹1,299', stock: '32 in stock', status: 'Active' }
                  ].map((p, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                      <div>
                        <p className="text-xs font-bold text-slate-800">{p.name}</p>
                        <p className="text-[9px] text-slate-400 font-semibold">{p.stock}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-slate-800">{p.price}</p>
                        <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[8px] font-extrabold uppercase">{p.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'Design' && (
              <div className="space-y-4">
                <h3 className="text-base font-extrabold text-slate-800">Store Customizer</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 border border-slate-100 rounded-xl shadow-sm space-y-2">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Primary Accent</p>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-indigo-600" />
                      <span className="text-[10px] font-mono text-slate-600 font-bold">#4F46E5</span>
                    </div>
                  </div>
                  <div className="bg-white p-3 border border-slate-100 rounded-xl shadow-sm space-y-2">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Base Font</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-800">Outfit Sans</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Settings' && (
              <div className="space-y-4">
                <h3 className="text-base font-extrabold text-slate-800">Store Settings</h3>
                <div className="bg-white p-4 border border-slate-100 rounded-xl shadow-sm space-y-3">
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">WhatsApp Order Recipient</label>
                    <input type="text" readOnly value="+91 70023 86345" className="w-full px-3 py-1.5 border border-slate-100 rounded-lg text-xs bg-slate-50 text-slate-600 outline-none" />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">UPI ID for Payments</label>
                    <input type="text" readOnly value="ashique@upi" className="w-full px-3 py-1.5 border border-slate-100 rounded-lg text-xs bg-slate-50 text-slate-600 outline-none" />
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

// ── INTERACTIVE STORE PREVIEW WIDGET ──
const previewProducts = [
  { 
    id: '1', 
    name: 'Wireless ANC Headphones', 
    price: 14999, 
    desc: 'Hybrid active noise cancelling with high-fidelity acoustic performance.', 
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80', 
    details: 'Immerse yourself in music with industry-leading hybrid active noise cancelling. Featuring high-res audio certification, customized acoustic drivers, and soft memory foam earcups for 40 hours of continuous wireless playback.' 
  },
  { 
    id: '2', 
    name: 'Mechanical Gaming Keyboard', 
    price: 7499, 
    desc: 'Hot-swappable linear switches with custom aluminum frame.', 
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=80', 
    details: 'Designed for comfort and precision. Featuring custom pre-lubed linear switches, hot-swappable PCB keys, customized doubleshot keycaps, and premium integrated RGB backlight profiles.' 
  },
  { 
    id: '3', 
    name: 'Minimalist Smart Watch', 
    price: 12999, 
    desc: 'AMOLED display with real-time health metrics and 14-day battery.', 
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80', 
    details: 'A clean smart watch featuring a brilliant always-on AMOLED touchscreen. Integrates comprehensive heart-rate tracking, sleep cycle metrics, blood-oxygen monitoring, and water-resistance up to 50 meters.' 
  }
];

export function InteractiveStorePreview() {
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [checkoutStep, setCheckoutStep] = useState(0); // 0 = details, 1 = checkout form, 2 = upi qr code
  const [formData, setFormData] = useState({ name: '', phone: '', address: '' });
  const [loading, setLoading] = useState(false);

  const openDetails = (p: any) => {
    setSelectedProduct(p);
    setCheckoutStep(0);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.address) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setCheckoutStep(2);
    }, 1000);
  };

  const resetFlow = () => {
    setSelectedProduct(null);
    setCheckoutStep(0);
    setFormData({ name: '', phone: '', address: '' });
  };

  return (
    <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl shadow-xl overflow-hidden flex flex-col aspect-[16/11]">
      {/* Mock Browser Header */}
      <div className="bg-white border-b border-slate-200/60 px-4 py-3 flex items-center gap-2 shrink-0">
        <div className="w-3 h-3 rounded-full bg-red-400" />
        <div className="w-3 h-3 rounded-full bg-yellow-400" />
        <div className="w-3 h-3 rounded-full bg-green-400" />
        <div className="flex-1 max-w-sm mx-auto bg-slate-100/80 border border-slate-200/20 py-1.5 px-4 rounded-lg flex items-center justify-center gap-1.5">
          <Globe size={11} className="text-slate-400" />
          <span className="text-[10px] font-bold text-slate-500 font-mono">electronics.instant-store.in</span>
        </div>
      </div>

      {/* Simulated Storefront Page */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-8 flex flex-col relative bg-white">
        
        {/* Mock Store Header */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 mb-8 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold text-xs">E</div>
            <div>
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight">Electronics Store</h4>
              <p className="text-[8px] font-extrabold text-slate-400 tracking-wider uppercase">Premium Goods</p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
            <ShoppingCart size={14} />
          </div>
        </div>

        {/* Product Catalog Grid */}
        <div className="grid grid-cols-3 gap-4 flex-1">
          {previewProducts.map((p) => (
            <div 
              key={p.id} 
              onClick={() => openDetails(p)}
              className="group cursor-pointer flex flex-col bg-slate-50/50 hover:bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-xl p-3 transition-all duration-300"
            >
              {/* Product Image */}
              <div className="aspect-[4/3] rounded-lg bg-slate-100 mb-3 flex items-center justify-center overflow-hidden relative border border-slate-100">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <h5 className="text-[10px] font-extrabold text-slate-800 line-clamp-1 uppercase tracking-tight">{p.name}</h5>
              <p className="text-[9px] font-bold text-indigo-600 mt-0.5">₹{p.price.toLocaleString()}</p>
            </div>
          ))}
        </div>

        {/* TEST OVERLAY INTERACTIVE MODAL */}
        {selectedProduct && (
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl border border-slate-100 shadow-2xl w-full max-w-sm max-h-[90%] overflow-y-auto p-5 relative animate-in zoom-in-95 duration-200">
              <button 
                onClick={resetFlow}
                className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-colors"
              >
                <X size={14} />
              </button>

              {/* Step 0: Product Info & Detail */}
              {checkoutStep === 0 && (
                <div className="space-y-4">
                  <div className="w-full h-32 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-100">
                    <img src={selectedProduct.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h5 className="text-sm font-extrabold text-slate-800 uppercase tracking-tight leading-tight">{selectedProduct.name}</h5>
                    <p className="text-base font-extrabold text-indigo-600 mt-1">₹{selectedProduct.price.toLocaleString()}</p>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">{selectedProduct.details}</p>
                  
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button 
                      onClick={() => setCheckoutStep(1)}
                      className="w-full py-2.5 rounded-lg bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-1.5"
                    >
                      <CreditCard size={12} /> Buy with UPI
                    </button>
                    <button 
                      onClick={() => {
                        alert(`Mock WhatsApp trigger: Redirecting to WhatsApp chat to order ${selectedProduct.name}`);
                        resetFlow();
                      }}
                      className="w-full py-2.5 rounded-lg bg-emerald-600 text-white text-[10px] font-bold hover:bg-emerald-700 transition-all flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare size={12} /> WhatsApp Order
                    </button>
                  </div>
                </div>
              )}

              {/* Step 1: Checkout Form */}
              {checkoutStep === 1 && (
                <form onSubmit={handleCheckoutSubmit} className="space-y-4 pt-4">
                  <h5 className="text-xs font-black text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-2">Customer Details</h5>
                  <div className="space-y-2.5">
                    <input 
                      type="text" 
                      required
                      placeholder="Your Full Name"
                      value={formData.name}
                      onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500 font-bold"
                    />
                    <input 
                      type="tel" 
                      required
                      placeholder="WhatsApp Mobile Number"
                      value={formData.phone}
                      onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500 font-bold"
                    />
                    <textarea 
                      required
                      placeholder="Delivery Address details"
                      rows={2}
                      value={formData.address}
                      onChange={(e) => setFormData(p => ({ ...p, address: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500 font-bold resize-none"
                    />
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <button 
                      type="button" 
                      onClick={() => setCheckoutStep(0)}
                      className="w-1/3 py-2.5 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-500 hover:bg-slate-50"
                    >
                      Back
                    </button>
                    <button 
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-2.5 rounded-lg bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700 transition-all flex items-center justify-center"
                    >
                      {loading ? 'Processing...' : 'Continue to Payment'}
                    </button>
                  </div>
                </form>
              )}

              {/* Step 2: UPI Mock Payment */}
              {checkoutStep === 2 && (
                <div className="text-center py-4 space-y-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto text-emerald-600">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <h5 className="text-xs font-black text-slate-800 uppercase tracking-widest">Direct UPI Deep Link</h5>
                    <p className="text-[9px] text-slate-400 font-bold mt-1">Scan the QR code to complete payment for {selectedProduct.name}</p>
                  </div>

                  {/* Simulated QR Code Box */}
                  <div className="w-32 h-32 bg-slate-50 border border-slate-200 rounded-lg mx-auto flex flex-col items-center justify-center p-3 relative">
                    {/* Mock QR dots grid */}
                    <div className="w-full h-full bg-slate-300 animate-pulse rounded" />
                    <span className="absolute text-[8px] font-extrabold text-slate-600 bg-white px-1.5 py-0.5 rounded shadow-sm">Mock UPI QR</span>
                  </div>

                  <p className="text-[10px] font-black text-indigo-600 font-mono">Amount: ₹{selectedProduct.price.toLocaleString()}</p>

                  <button 
                    onClick={resetFlow}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold rounded-lg transition-colors"
                  >
                    Done (Simulate Success)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── FAQ SECTION CLIENT COMPONENT ──
interface FAQItem {
  q: string;
  a: string;
}

export function FaqSection({ faqs }: { faqs: FAQItem[] }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      {faqs.map((faq, i) => (
        <div key={i} className="bg-white border border-slate-200/60 rounded-xl overflow-hidden shadow-sm transition-all duration-300">
          <button
            className="w-full flex items-center justify-between p-5 md:p-6 text-left group"
            onClick={() => setOpenFaq(openFaq === i ? null : i)}
          >
            <span className="text-sm font-bold text-slate-800 hover:text-indigo-600 transition-colors">{faq.q}</span>
            <div className={`transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`}>
              <ChevronDown size={14} className="text-slate-400 group-hover:text-slate-700" />
            </div>
          </button>
          {openFaq === i && (
            <div className="px-5 md:px-6 pb-5 md:pb-6 text-xs text-slate-500 font-semibold leading-relaxed animate-in fade-in duration-300">
              {faq.a}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
