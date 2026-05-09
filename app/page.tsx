'use client';

import Link from 'next/link';
import {
  Store, Zap, MessageCircle, CreditCard, Palette, ShoppingBag, ArrowRight,
  Check, ChevronDown, ChevronUp, Sparkles, Globe, BarChart3, Shield,
  Star, Menu, X
} from 'lucide-react';
import { useState } from 'react';

const features = [
  { icon: Globe, title: 'Instant Store Link', desc: 'Get a beautiful shareable link for your Instagram bio in seconds.' },
  { icon: ShoppingBag, title: 'Unlimited Products', desc: 'Add as many products as you want with images, variants, and pricing.' },
  { icon: MessageCircle, title: 'WhatsApp Orders', desc: 'Customers can order directly via WhatsApp with auto-filled messages.' },
  { icon: CreditCard, title: 'Online Payments', desc: 'Accept UPI payments directly from your store. Available on Pro plan.' },
  { icon: Palette, title: 'Custom Branding', desc: 'Choose your colors, fonts, and upload your logo for a branded experience.' },
  { icon: BarChart3, title: 'Order Dashboard', desc: 'Track all orders, payments, and customer details in one place.' },
];

const starterFeatures = [
  'Beautiful store website',
  'Product catalog',
  'WhatsApp orders',
  'Custom colors & branding',
  'Shareable store link',
  'Unlimited products',
];

const proFeatures = [
  'Everything in Starter',
  'Online UPI payments',
  'Order dashboard',
  'Payment tracking',
  'Priority support',
  'Analytics (coming soon)',
];

const faqs = [
  { q: 'How does InstaStore work?', a: 'Sign up, create your store, add products, customize your branding, and share your unique store link on Instagram or WhatsApp. Customers can browse and order directly!' },
  { q: 'Do I need technical skills?', a: 'Not at all! InstaStore is designed for anyone. If you can use Instagram, you can create a store. No coding, no setup headaches.' },
  { q: 'How do customers place orders?', a: 'On the Starter plan, customers click "Buy on WhatsApp" which opens a pre-filled WhatsApp message. On Pro, they can pay directly via UPI on your store.' },
  { q: 'Can I customize my store design?', a: 'Yes! You can change colors, fonts, upload your logo and banner, and toggle various display options to match your brand.' },
  { q: 'What payment methods are supported?', a: 'Pro plan supports UPI payments. Starter plan uses WhatsApp-based ordering where you can arrange payment directly with customers.' },
  { q: 'Is there a free trial?', a: 'The Starter plan is completely free to use! You can upgrade to Pro anytime for advanced features like online payments and order tracking.' },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white overflow-x-hidden">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Store size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">Insta<span className="gradient-text">Store</span></span>
          </Link>
          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="text-sm text-slate-400 hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="text-sm text-slate-400 hover:text-white transition-colors">FAQ</a>
            <Link href="/login" className="text-sm text-slate-300 hover:text-white transition-colors font-medium">Login</Link>
            <Link href="/signup" className="btn-primary !py-2.5 !px-5 !text-sm">Get Started <ArrowRight size={14} /></Link>
          </div>
          {/* Mobile hamburger */}
          <button className="md:hidden text-slate-300" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {/* Mobile menu */}
        {mobileMenu && (
          <div className="md:hidden border-t border-white/5 bg-[#0a0a1a]/95 backdrop-blur-lg px-4 pb-6 pt-4 space-y-3">
            <a href="#features" onClick={() => setMobileMenu(false)} className="block py-2 text-slate-300 hover:text-white">Features</a>
            <a href="#pricing" onClick={() => setMobileMenu(false)} className="block py-2 text-slate-300 hover:text-white">Pricing</a>
            <a href="#faq" onClick={() => setMobileMenu(false)} className="block py-2 text-slate-300 hover:text-white">FAQ</a>
            <Link href="/login" className="block py-2 text-slate-300 hover:text-white font-medium">Login</Link>
            <Link href="/signup" className="btn-primary w-full !text-sm mt-2">Get Started <ArrowRight size={14} /></Link>
          </div>
        )}
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 px-4">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/15 rounded-full blur-[100px] animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 w-60 h-60 bg-pink-500/10 rounded-full blur-[80px] animate-float" style={{ animationDelay: '4s' }} />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }} />
        </div>

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-indigo-300 mb-8 animate-slide-up">
            <Sparkles size={14} className="text-indigo-400" />
            <span>Built for Instagram & WhatsApp sellers</span>
            <ArrowRight size={12} />
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Create your online store{' '}
            <span className="gradient-text">in 60 seconds</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Turn your Instagram followers into customers. Build a beautiful store,
            add products, and share your link — no coding, no hassle.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <Link href="/signup" className="btn-primary !py-4 !px-8 !text-base animate-pulse-glow">
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link href="/login" className="btn-secondary !py-4 !px-8 !text-base">
              Login to Dashboard
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-16 flex items-center justify-center gap-6 animate-slide-up" style={{ animationDelay: '0.5s' }}>
            <div className="flex -space-x-3">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-[#0a0a1a] bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-xs font-bold">
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(i => <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />)}
              </div>
              <p className="text-sm text-slate-400">Trusted by <span className="text-white font-semibold">2,000+</span> sellers</p>
            </div>
          </div>

          {/* Floating mockup */}
          <div className="mt-16 relative animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <div className="gradient-border p-6 max-w-3xl mx-auto">
              <div className="relative z-10 bg-[#12122a] rounded-xl p-4 sm:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                  <div className="flex-1 bg-white/5 rounded-lg h-8 ml-4 flex items-center px-3">
                    <span className="text-xs text-slate-500">instastore.app/your-store</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { name: 'Summer Dress', price: '₹1,299', color: 'from-pink-500/20 to-rose-500/20' },
                    { name: 'Gold Earrings', price: '₹899', color: 'from-amber-500/20 to-yellow-500/20' },
                    { name: 'Handmade Bag', price: '₹2,499', color: 'from-indigo-500/20 to-blue-500/20' },
                  ].map((item, i) => (
                    <div key={i} className={`bg-gradient-to-br ${item.color} rounded-xl p-4 border border-white/5`}>
                      <div className="w-full h-20 rounded-lg bg-white/5 mb-3 flex items-center justify-center">
                        <ShoppingBag size={24} className="text-slate-500" />
                      </div>
                      <p className="text-sm font-medium text-slate-200">{item.name}</p>
                      <p className="text-xs text-indigo-400 font-semibold mt-1">{item.price}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section id="features" className="py-24 px-4 relative">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
        </div>
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="text-sm text-indigo-400 font-semibold tracking-wider uppercase">Features</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 mb-4">
              Everything you need to <span className="gradient-text">sell online</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              From product catalogs to payment collection, we&apos;ve got you covered.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {features.map((f, i) => (
              <div key={i} className="feature-card group">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform">
                  <f.icon size={24} className="text-indigo-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ── */}
      <section className="py-24 px-4 relative">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-sm text-indigo-400 font-semibold tracking-wider uppercase">How it Works</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 mb-4">
              Start selling in <span className="gradient-text">3 easy steps</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 stagger-children">
            {[
              { step: '01', title: 'Create your store', desc: 'Sign up and set up your store name, logo, and branding in minutes.', icon: Store },
              { step: '02', title: 'Add your products', desc: 'Upload photos, set prices, add variants and descriptions.', icon: ShoppingBag },
              { step: '03', title: 'Share & start selling', desc: 'Copy your store link, put it in your Instagram bio, and watch orders come in.', icon: Zap },
            ].map((s, i) => (
              <div key={i} className="relative text-center">
                <div className="text-6xl font-black text-indigo-500/10 mb-4">{s.step}</div>
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-4">
                  <s.icon size={28} className="text-indigo-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{s.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
                {i < 2 && (
                  <div className="hidden md:block absolute top-12 right-0 translate-x-1/2 w-20 h-px bg-gradient-to-r from-indigo-500/30 to-transparent" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing Section ── */}
      <section id="pricing" className="py-24 px-4 relative">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[120px]" />
        </div>
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="text-sm text-indigo-400 font-semibold tracking-wider uppercase">Pricing</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 mb-4">
              Simple, <span className="gradient-text">transparent</span> pricing
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Start free, upgrade when you&apos;re ready. No hidden charges.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Starter */}
            <div className="pricing-card">
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-1">Starter</h3>
                <p className="text-sm text-slate-400">Perfect for getting started</p>
              </div>
              <div className="mb-8">
                <span className="text-4xl font-bold">Free</span>
                <span className="text-slate-400 ml-2 text-sm">forever</span>
              </div>
              <ul className="space-y-3 mb-8">
                {starterFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                    <Check size={16} className="text-green-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="btn-secondary w-full">
                Get Started Free
              </Link>
            </div>
            {/* Pro */}
            <div className="pricing-card popular">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-4 py-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-xs font-semibold tracking-wider uppercase">
                  Most Popular
                </span>
              </div>
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-1">Pro</h3>
                <p className="text-sm text-slate-400">For serious sellers</p>
              </div>
              <div className="mb-8">
                <span className="text-4xl font-bold">₹499</span>
                <span className="text-slate-400 ml-2 text-sm">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {proFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                    <Check size={16} className="text-indigo-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="btn-primary w-full">
                Start Pro Plan <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ Section ── */}
      <section id="faq" className="py-24 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-sm text-indigo-400 font-semibold tracking-wider uppercase">FAQ</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-3 mb-4">
              Frequently asked <span className="gradient-text">questions</span>
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="glass-card cursor-pointer"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <div className="flex items-center justify-between p-5">
                  <span className="font-medium text-slate-200">{faq.q}</span>
                  {openFaq === i
                    ? <ChevronUp size={18} className="text-indigo-400 shrink-0" />
                    : <ChevronDown size={18} className="text-slate-500 shrink-0" />
                  }
                </div>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-sm text-slate-400 leading-relaxed border-t border-white/5 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-24 px-4 relative">
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="gradient-border p-10 sm:p-16 text-center">
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Ready to <span className="gradient-text">start selling</span>?
              </h2>
              <p className="text-slate-400 mb-8 max-w-lg mx-auto">
                Join thousands of Instagram sellers who are growing their business with InstaStore.
              </p>
              <Link href="/signup" className="btn-primary !py-4 !px-10 !text-base">
                Create Your Store Now <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <Store size={16} className="text-white" />
                </div>
                <span className="text-lg font-bold">InstaStore</span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                The easiest way for social sellers to build their online presence.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-4 text-slate-300">Product</h4>
              <ul className="space-y-2.5">
                <li><a href="#features" className="text-sm text-slate-500 hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="text-sm text-slate-500 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#faq" className="text-sm text-slate-500 hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-4 text-slate-300">Company</h4>
              <ul className="space-y-2.5">
                <li><a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-4 text-slate-300">Legal</h4>
              <ul className="space-y-2.5">
                <li><a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">Refund Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-600">© 2026 InstaStore. All rights reserved.</p>
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-green-500" />
              <span className="text-sm text-slate-500">Secured with SSL</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
