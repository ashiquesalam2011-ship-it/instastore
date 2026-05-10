'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Zap, MessageCircle, CreditCard, Palette, ShoppingBag, ArrowRight,
  Check, ChevronDown, ChevronUp, Globe, BarChart3, Shield,
  Star, Menu, X
} from 'lucide-react';
import { useState } from 'react';

const features = [
  { icon: Globe, title: 'Instant Store Link', desc: 'Get a beautiful shareable link for your Instagram bio in seconds.' },
  { icon: ShoppingBag, title: 'Product Catalog', desc: 'Add products with images, variants, and pricing to showcase to customers.' },
  { icon: MessageCircle, title: 'WhatsApp Orders', desc: 'Customers can order directly via WhatsApp with auto-filled messages.' },
  { icon: CreditCard, title: 'Online Payments', desc: 'Accept UPI payments directly from your store. Available on Pro plan.' },
  { icon: Palette, title: 'Custom Branding', desc: 'Choose your colors, fonts, and upload your logo for a branded experience.' },
  { icon: BarChart3, title: 'Order Dashboard', desc: 'Track all orders, payments, and customer details in one place.' },
];

const basicFeatures = [
  'Store website link',
  'Up to 20 products catalog',
  'WhatsApp orders',
  'Custom colors & branding',
];

const growthFeatures = [
  'Everything in Basic',
  'Up to 50 products catalog',
  'Priority support',
];

const proFeatures = [
  'Everything in Growth',
  'Up to 100 products catalog',
  'Online UPI payments',
  'Order tracking system',
];

const faqs = [
  { q: 'How does Instant Store work?', a: 'Sign up, create your store, add products, customize your branding, and share your unique store link on Instagram or WhatsApp. Customers can browse and order directly!' },
  { q: 'Do I need technical skills?', a: 'Not at all! Instant Store is designed for anyone. If you can use Instagram, you can create a store. No coding, no setup headaches.' },
  { q: 'How do customers place orders?', a: 'On the Basic and Growth plans, customers click "Buy on WhatsApp" which opens a pre-filled WhatsApp message. On Pro, they can pay directly via UPI on your store.' },
  { q: 'Can I customize my store design?', a: 'Yes! You can change colors, fonts, upload your logo and banner, and toggle various display options to match your brand.' },
  { q: 'What payment methods are supported?', a: 'Pro plan supports UPI payments. Basic and Growth plans use WhatsApp-based ordering where you can arrange payment directly with customers.' },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="Instant Store Logo" width={36} height={36} className="rounded-xl" />
            <span className="text-xl font-bold tracking-tight">Instant Store</span>
          </Link>
          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-zinc-400 hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="text-sm text-zinc-400 hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="text-sm text-zinc-400 hover:text-white transition-colors">FAQ</a>
            <Link href="/login" className="text-sm text-zinc-300 hover:text-white transition-colors font-medium">Login</Link>
            <Link href="/signup" className="btn-primary !py-2 !px-4 !text-sm">Get Started <ArrowRight size={14} /></Link>
          </div>
          {/* Mobile hamburger */}
          <button className="md:hidden text-zinc-300 p-2" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {/* Mobile menu */}
        {mobileMenu && (
          <div className="md:hidden border-t border-zinc-800 bg-black px-4 pb-6 pt-4 space-y-3">
            <a href="#features" onClick={() => setMobileMenu(false)} className="block py-2 text-zinc-300 hover:text-white text-base">Features</a>
            <a href="#pricing" onClick={() => setMobileMenu(false)} className="block py-2 text-zinc-300 hover:text-white text-base">Pricing</a>
            <a href="#faq" onClick={() => setMobileMenu(false)} className="block py-2 text-zinc-300 hover:text-white text-base">FAQ</a>
            <Link href="/login" className="block py-2 text-zinc-300 hover:text-white font-medium text-base">Login</Link>
            <Link href="/signup" className="btn-primary w-full justify-center mt-4">Get Started <ArrowRight size={16} /></Link>
          </div>
        )}
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-24 px-4">
        <div className="relative z-10 text-center max-w-4xl mx-auto mt-4 sm:mt-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-zinc-700 bg-zinc-900/50 text-xs sm:text-sm text-zinc-300 mb-6 sm:mb-8">
            <Globe size={14} className="text-zinc-400" />
            <span>Built for Instagram, WhatsApp sellers & local resellers</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-4 sm:mb-6 tracking-tight">
            Create your online store <span className="text-zinc-400 italic">in 60 seconds</span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed px-2">
            Turn your followers into customers. Build a beautiful store,
            add products, and share your link — no coding, no hassle.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4 sm:px-0 w-full">
            <Link href="/signup" className="btn-primary w-full sm:w-auto !py-3 sm:!py-4 !px-6 sm:!px-8 !text-base">
              Get Started Now <ArrowRight size={18} />
            </Link>
            <Link href="/login" className="btn-secondary w-full sm:w-auto !py-3 sm:!py-4 !px-6 sm:!px-8 !text-base">
              Login to Dashboard
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-12 sm:mt-16 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <div className="flex -space-x-3">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-black bg-white flex items-center justify-center text-black text-xs font-bold">
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-1 mb-1">
                {[1,2,3,4,5].map(i => <Star key={i} size={14} className="text-white fill-white" />)}
              </div>
              <p className="text-xs sm:text-sm text-zinc-400">Trusted by <span className="text-white font-semibold">2,000+</span> resellers</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section id="features" className="py-16 sm:py-24 px-4 bg-zinc-900/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 sm:mb-16 px-2">
            <span className="text-xs sm:text-sm text-zinc-400 font-semibold tracking-widest uppercase">Features</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 mb-4 tracking-tight">
              Everything you need to <span className="text-zinc-400">sell online</span>
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
              From product catalogs to payment collection, we&apos;ve got you covered.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-zinc-800 flex items-center justify-center mx-auto mb-4 sm:mb-5">
                  <f.icon size={22} className="text-white" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing Section ── */}
      <section id="pricing" className="py-16 sm:py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 sm:mb-16 px-2">
            <span className="text-xs sm:text-sm text-zinc-400 font-semibold tracking-widest uppercase">Pricing</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 mb-4 tracking-tight">
              Simple, transparent pricing
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
              Choose the right plan to grow your reselling business.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Basic */}
            <div className="pricing-card">
              <div className="mb-6">
                <h3 className="text-lg sm:text-xl font-semibold mb-1">Basic</h3>
                <p className="text-xs sm:text-sm text-zinc-400">Perfect for getting started</p>
              </div>
              <div className="mb-8">
                <span className="text-3xl sm:text-4xl font-bold">₹499</span>
                <span className="text-zinc-400 ml-1 text-xs sm:text-sm">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {basicFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-xs sm:text-sm text-zinc-300">
                    <Check size={16} className="text-white shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="btn-secondary w-full text-center block !py-3">
                Get Started
              </Link>
            </div>
            
            {/* Growth */}
            <div className="pricing-card popular">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white text-black text-[10px] sm:text-xs font-bold tracking-wider uppercase">
                  Most Popular
                </span>
              </div>
              <div className="mb-6">
                <h3 className="text-lg sm:text-xl font-semibold mb-1">Growth</h3>
                <p className="text-xs sm:text-sm text-zinc-400">For growing sellers</p>
              </div>
              <div className="mb-8">
                <span className="text-3xl sm:text-4xl font-bold">₹1,499</span>
                <span className="text-zinc-400 ml-1 text-xs sm:text-sm">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {growthFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-xs sm:text-sm text-zinc-300">
                    <Check size={16} className="text-white shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="btn-primary w-full text-center block !py-3">
                Start Growth Plan
              </Link>
            </div>

            {/* Pro */}
            <div className="pricing-card">
              <div className="mb-6">
                <h3 className="text-lg sm:text-xl font-semibold mb-1">Pro</h3>
                <p className="text-xs sm:text-sm text-zinc-400">For serious resellers</p>
              </div>
              <div className="mb-8">
                <span className="text-3xl sm:text-4xl font-bold">₹3,499</span>
                <span className="text-zinc-400 ml-1 text-xs sm:text-sm">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {proFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-xs sm:text-sm text-zinc-300">
                    <Check size={16} className="text-white shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="btn-secondary w-full text-center block !py-3">
                Start Pro Plan
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ Section ── */}
      <section id="faq" className="py-16 sm:py-24 px-4 bg-zinc-900/30">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <span className="text-xs sm:text-sm text-zinc-400 font-semibold tracking-widest uppercase">FAQ</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-3 mb-4 tracking-tight">
              Frequently asked questions
            </h2>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="bg-zinc-900 border border-zinc-800 rounded-lg cursor-pointer transition-colors hover:bg-zinc-800"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <div className="flex items-center justify-between p-4 sm:p-5">
                  <span className="font-medium text-sm sm:text-base text-zinc-200 pr-4">{faq.q}</span>
                  {openFaq === i
                    ? <ChevronUp size={18} className="text-white shrink-0" />
                    : <ChevronDown size={18} className="text-zinc-500 shrink-0" />
                  }
                </div>
                {openFaq === i && (
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-xs sm:text-sm text-zinc-400 leading-relaxed border-t border-zinc-800 pt-3 sm:pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-zinc-800 py-10 sm:py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <Image src="/logo.png" alt="Instant Store Logo" width={36} height={36} className="rounded-xl" />
                <span className="text-lg font-bold">Instant Store</span>
              </div>
              <p className="text-sm text-zinc-500 leading-relaxed max-w-sm">
                The easiest way for social sellers to build their online presence.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-4 text-zinc-300">Product</h4>
              <ul className="space-y-3 sm:space-y-2.5">
                <li><a href="#features" className="text-sm text-zinc-500 hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="text-sm text-zinc-500 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#faq" className="text-sm text-zinc-500 hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-zinc-800 pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-zinc-600">© 2026 Instant Store. All rights reserved.</p>
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-zinc-500" />
              <span className="text-xs sm:text-sm text-zinc-500">Secured with SSL</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ── Owner Info Strip ── */}
      <div className="border-t border-zinc-900 bg-black/60 backdrop-blur-sm py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-center sm:text-left">
          {/* Avatar / Badge */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 text-white font-bold text-sm shadow-lg shadow-indigo-500/20">
            AS
          </div>
          {/* Info */}
          <div className="space-y-0.5">
            <p className="text-xs text-zinc-500 uppercase tracking-widest font-medium">Built &amp; Owned by</p>
            <p className="text-white font-bold text-base tracking-tight">Ashique Salam</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 mt-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] font-medium">
                🎓 Student
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[11px] font-medium">
                ⚡ CodeRoadMap Course
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 text-[11px] font-medium">
                📍 Goalpara, Assam
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
