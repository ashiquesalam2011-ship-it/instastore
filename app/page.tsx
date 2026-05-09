'use client';

import Link from 'next/link';
import {
  Store, Zap, MessageCircle, CreditCard, Palette, ShoppingBag, ArrowRight,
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
  { q: 'How does InstaStore work?', a: 'Sign up, create your store, add products, customize your branding, and share your unique store link on Instagram or WhatsApp. Customers can browse and order directly!' },
  { q: 'Do I need technical skills?', a: 'Not at all! InstaStore is designed for anyone. If you can use Instagram, you can create a store. No coding, no setup headaches.' },
  { q: 'How do customers place orders?', a: 'On the Basic and Growth plans, customers click "Buy on WhatsApp" which opens a pre-filled WhatsApp message. On Pro, they can pay directly via UPI on your store.' },
  { q: 'Can I customize my store design?', a: 'Yes! You can change colors, fonts, upload your logo and banner, and toggle various display options to match your brand.' },
  { q: 'What payment methods are supported?', a: 'Pro plan supports UPI payments. Basic and Growth plans use WhatsApp-based ordering where you can arrange payment directly with customers.' },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white overflow-x-hidden">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0f172a] border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <Store size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">InstaStore</span>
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
          <div className="md:hidden border-t border-slate-800 bg-[#0f172a] px-4 pb-6 pt-4 space-y-3">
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
        <div className="relative z-10 text-center max-w-4xl mx-auto mt-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-sm text-indigo-300 mb-8">
            <Globe size={14} className="text-indigo-400" />
            <span>Built for Instagram, WhatsApp sellers & local resellers</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-6">
            Create your online store <span className="text-indigo-400">in 60 seconds</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Turn your followers into customers. Build a beautiful store,
            add products, and share your link — no coding, no hassle.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="btn-primary !py-4 !px-8 !text-base">
              Get Started Now <ArrowRight size={18} />
            </Link>
            <Link href="/login" className="btn-secondary !py-4 !px-8 !text-base">
              Login to Dashboard
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-16 flex items-center justify-center gap-6">
            <div className="flex -space-x-3">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-[#0f172a] bg-indigo-600 flex items-center justify-center text-xs font-bold">
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(i => <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />)}
              </div>
              <p className="text-sm text-slate-400">Trusted by <span className="text-white font-semibold">2,000+</span> resellers</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section id="features" className="py-24 px-4 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-sm text-indigo-400 font-semibold tracking-wider uppercase">Features</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 mb-4">
              Everything you need to <span className="text-indigo-400">sell online</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              From product catalogs to payment collection, we&apos;ve got you covered.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-5">
                  <f.icon size={24} className="text-indigo-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing Section ── */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-sm text-indigo-400 font-semibold tracking-wider uppercase">Pricing</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Choose the right plan to grow your reselling business.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Basic */}
            <div className="pricing-card">
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-1">Basic</h3>
                <p className="text-sm text-slate-400">Perfect for getting started</p>
              </div>
              <div className="mb-8">
                <span className="text-4xl font-bold">₹499</span>
                <span className="text-slate-400 ml-2 text-sm">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {basicFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                    <Check size={16} className="text-indigo-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="btn-secondary w-full text-center block">
                Get Started
              </Link>
            </div>
            
            {/* Growth */}
            <div className="pricing-card popular">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-4 py-1.5 rounded-full bg-indigo-600 text-xs font-semibold tracking-wider uppercase text-white">
                  Most Popular
                </span>
              </div>
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-1">Growth</h3>
                <p className="text-sm text-slate-400">For growing sellers</p>
              </div>
              <div className="mb-8">
                <span className="text-4xl font-bold">₹1,499</span>
                <span className="text-slate-400 ml-2 text-sm">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {growthFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                    <Check size={16} className="text-indigo-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="btn-primary w-full text-center block">
                Start Growth Plan
              </Link>
            </div>

            {/* Pro */}
            <div className="pricing-card">
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-1">Pro</h3>
                <p className="text-sm text-slate-400">For serious resellers</p>
              </div>
              <div className="mb-8">
                <span className="text-4xl font-bold">₹3,499</span>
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
              <Link href="/signup" className="btn-secondary w-full text-center block">
                Start Pro Plan
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ Section ── */}
      <section id="faq" className="py-24 px-4 bg-slate-900/50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-sm text-indigo-400 font-semibold tracking-wider uppercase">FAQ</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-3 mb-4">
              Frequently asked questions
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="bg-slate-800 border border-slate-700 rounded-lg cursor-pointer transition-colors hover:bg-slate-700"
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
                  <div className="px-5 pb-5 text-sm text-slate-400 leading-relaxed border-t border-slate-700 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center">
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
          </div>
          <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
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
