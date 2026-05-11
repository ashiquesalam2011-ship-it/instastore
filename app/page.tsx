'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Zap, MessageCircle, CreditCard, Palette, ShoppingBag, ArrowRight,
  Check, ChevronDown, ChevronUp, Globe, BarChart3, Shield,
  Star, Menu, X, Sparkles, Rocket, Users
} from 'lucide-react';
import { useState, useEffect } from 'react';

const features = [
  { icon: Globe, title: 'Instant Store Link', desc: 'Get a professional, shareable link for your Instagram bio in seconds. No technical setup required.' },
  { icon: ShoppingBag, title: 'Luxury Catalog', desc: 'Display your products with high-resolution imagery, variants, and dynamic pricing.' },
  { icon: MessageCircle, title: 'WhatsApp Integration', desc: 'Direct-to-WhatsApp ordering flow with pre-filled customer details and product info.' },
  { icon: CreditCard, title: 'Secure Payments', desc: 'Accept UPI and online payments directly. Fully integrated with your business bank account.' },
  { icon: Palette, title: 'Brand Identity', desc: 'Total control over your store aesthetic. Upload logos, customize colors, and define your voice.' },
  { icon: BarChart3, title: 'Insightful Analytics', desc: 'Monitor your growth with detailed order tracking, visitor stats, and revenue reports.' },
];

const pricingPlans = [
  {
    name: 'Basic',
    price: '499',
    desc: 'For emerging sellers',
    features: ['Store website link', 'Up to 20 products', 'WhatsApp orders', 'Standard branding'],
    cta: 'Start Selling',
    popular: false
  },
  {
    name: 'Growth',
    price: '1,499',
    desc: 'Most popular choice',
    features: ['Everything in Basic', 'Up to 50 products', 'Priority support', 'Advanced customization'],
    cta: 'Scale Your Brand',
    popular: true
  },
  {
    name: 'Pro',
    price: '3,499',
    desc: 'For serious entrepreneurs',
    features: ['Everything in Growth', 'Unlimited products', 'Online UPI payments', 'Order management CRM'],
    cta: 'Go Professional',
    popular: false
  }
];

const faqs = [
  { q: 'How quickly can I go live?', a: 'You can have your store up and running in under 60 seconds. Just sign up, add your first product, and share your link.' },
  { q: 'Is it mobile friendly?', a: 'Absolutely. Every Instant Store is built with a mobile-first approach, ensuring a premium experience for your Instagram and WhatsApp customers.' },
  { q: 'How do I handle payments?', a: 'On Basic and Growth plans, customers order via WhatsApp and you handle payments directly. On Pro, we provide integrated UPI payment support.' },
  { q: 'Can I use my own domain?', a: 'Yes, Pro users can connect their custom domains for a fully branded white-label experience.' },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen selection:bg-violet-500/30 selection:text-white">
      {/* Background Effect */}
      <div className="bg-mesh" />

      {/* ── Navbar ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-background/80 backdrop-blur-xl border-b border-white/5 py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-110 transition-transform">
              <Rocket size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Instant Store</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-10">
            <a href="#features" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">FAQ</a>
            <div className="w-px h-4 bg-white/10 mx-2" />
            <Link href="/login" className="text-sm font-semibold text-zinc-300 hover:text-white">Login</Link>
            <Link href="/signup" className="btn-primary">Start Free Trial</Link>
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden text-white p-2" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenu && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-background/95 backdrop-blur-2xl border-b border-white/5 p-6 flex flex-col gap-4 animate-in slide-in-from-top-4 duration-300">
            <a href="#features" onClick={() => setMobileMenu(false)} className="text-lg font-medium py-2">Features</a>
            <a href="#pricing" onClick={() => setMobileMenu(false)} className="text-lg font-medium py-2">Pricing</a>
            <a href="#faq" onClick={() => setMobileMenu(false)} className="text-lg font-medium py-2">FAQ</a>
            <hr className="border-white/5" />
            <Link href="/login" className="text-lg font-medium py-2">Login</Link>
            <Link href="/signup" className="btn-primary w-full py-4 text-lg">Get Started</Link>
          </div>
        )}
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 text-xs sm:text-sm font-medium text-violet-300 mb-10 animate-fade-in">
            <Sparkles size={14} />
            <span>Empowering 2,000+ modern retailers worldwide</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter leading-[0.9]">
            The <span className="text-accent-gradient">Luxury Standard</span> <br />
            for Social Commerce
          </h1>

          <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
            Transform your Instagram profile into a high-converting storefront in seconds. 
            No technical debt. No design compromise. Just growth.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mb-20">
            <Link href="/signup" className="btn-primary px-10 py-4 text-lg group">
              Start Your Store <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/login" className="btn-secondary px-10 py-4 text-lg">
              View Demo
            </Link>
          </div>

          {/* Hero Visual */}
          <div className="relative max-w-5xl mx-auto mt-10 p-4 rounded-3xl glass border border-white/10 shadow-2xl">
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-violet-600/20 blur-[100px] rounded-full" />
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-600/20 blur-[100px] rounded-full" />
            <div className="overflow-hidden rounded-2xl aspect-[16/9] relative">
               <Image 
                src="/premium_saas_dashboard_mockup_1778509028504.png" 
                alt="Instant Store Dashboard Mockup" 
                fill 
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section id="features" className="py-32 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-left mb-20 max-w-3xl">
            <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tight">
              Engineered for <span className="text-accent-gradient">Excellence</span>
            </h2>
            <p className="text-lg text-zinc-400 font-medium">
              We provide the tools. You provide the vision. Together, we build your empire.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div key={i} className="glass-card p-10 group">
                <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-8 border border-white/10 group-hover:bg-violet-600/10 group-hover:border-violet-500/30 transition-all duration-300">
                  <f.icon size={26} className="text-violet-400 group-hover:text-violet-300" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">{f.title}</h3>
                <p className="text-zinc-400 leading-relaxed font-medium">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Social Proof ── */}
      <section className="py-20 border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-center gap-12 md:gap-24 opacity-50 grayscale hover:grayscale-0 transition-all duration-700">
           {/* Mock Brand Logos */}
           <div className="text-xl font-black text-white tracking-widest">MODERNA</div>
           <div className="text-xl font-black text-white tracking-widest italic">VOGUE</div>
           <div className="text-xl font-black text-white tracking-widest">LUMINA</div>
           <div className="text-xl font-black text-white tracking-widest">AETHER</div>
           <div className="text-xl font-black text-white tracking-widest italic">ELITE</div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl sm:text-6xl font-black text-white mb-6 tracking-tight">Simple Pricing. <span className="text-zinc-500">No Hidden Fees.</span></h2>
            <p className="text-lg text-zinc-400">Invest in your brand with plans that scale with you.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingPlans.map((p, i) => (
              <div key={i} className={`relative glass-card p-10 flex flex-col ${p.popular ? 'border-violet-500/50 shadow-2xl shadow-violet-500/10 scale-105 z-10' : ''}`}>
                {p.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-violet-600 text-[10px] font-bold text-white uppercase tracking-widest">
                    Best Value
                  </div>
                )}
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-white mb-2">{p.name}</h3>
                  <p className="text-sm text-zinc-500 font-medium">{p.desc}</p>
                </div>
                <div className="mb-10">
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-black text-white">₹{p.price}</span>
                    <span className="text-zinc-500 font-medium">/mo</span>
                  </div>
                </div>
                <ul className="space-y-4 mb-12 flex-1">
                  {p.features.map((f, fi) => (
                    <li key={fi} className="flex items-center gap-3 text-zinc-300 font-medium text-sm">
                      <div className="w-5 h-5 rounded-full bg-violet-500/10 flex items-center justify-center shrink-0">
                        <Check size={12} className="text-violet-400" />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={p.popular ? 'btn-primary py-4' : 'btn-secondary py-4'}>
                  {p.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-black text-white mb-12 text-center tracking-tight">Curiosities</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="glass-card !bg-white/5 border-white/5 overflow-hidden transition-all duration-300"
              >
                <button
                  className="w-full flex items-center justify-between p-8 text-left group"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="text-lg font-bold text-zinc-200 group-hover:text-white transition-colors">{faq.q}</span>
                  <div className={`transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`}>
                    <ChevronDown size={20} className="text-zinc-500" />
                  </div>
                </button>
                {openFaq === i && (
                  <div className="px-8 pb-8 text-zinc-400 font-medium leading-relaxed animate-in fade-in slide-in-from-top-2">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="relative glass-card p-12 md:p-24 overflow-hidden text-center rounded-[3rem] border-violet-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 to-indigo-600/20 -z-10" />
            <h2 className="text-4xl md:text-7xl font-black text-white mb-8 tracking-tighter leading-none">
              Ready to <span className="text-accent-gradient">elevate</span> <br /> your brand?
            </h2>
            <p className="text-xl text-zinc-400 mb-12 max-w-2xl mx-auto font-medium">
              Join thousands of sellers who have already transformed their social media profiles into high-performance sales engines.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link href="/signup" className="btn-primary px-12 py-5 text-xl font-black">
                Claim Your Link Now
              </Link>
              <div className="flex -space-x-4">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-12 h-12 rounded-full border-2 border-background bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-white">
                    USER
                  </div>
                ))}
                <div className="w-12 h-12 rounded-full border-2 border-background bg-violet-600 flex items-center justify-center text-[10px] font-bold text-white">
                  +2k
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-20 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
            <div className="col-span-1 md:col-span-2">
               <Link href="/" className="flex items-center gap-3 mb-8">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                  <Rocket size={16} className="text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight text-white">Instant Store</span>
              </Link>
              <p className="text-zinc-500 max-w-sm font-medium leading-relaxed">
                The world&apos;s most sophisticated commerce infrastructure for social sellers.
                Built in Assam, India for the global marketplace.
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Product</h4>
              <ul className="space-y-4">
                <li><a href="#features" className="text-zinc-500 hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="text-zinc-500 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#faq" className="text-zinc-500 hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Connect</h4>
              <ul className="space-y-4">
                <li><a href="#" className="text-zinc-500 hover:text-white transition-colors">Twitter</a></li>
                <li><a href="#" className="text-zinc-500 hover:text-white transition-colors">Instagram</a></li>
                <li><a href="#" className="text-zinc-500 hover:text-white transition-colors">WhatsApp</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-sm text-zinc-600">© 2026 Instant Store. Crafted with precision.</p>
            <div className="flex items-center gap-8">
              <span className="text-sm text-zinc-600 hover:text-zinc-400 cursor-pointer">Privacy Policy</span>
              <span className="text-sm text-zinc-600 hover:text-zinc-400 cursor-pointer">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ── Owner Info Strip ── */}
      <div className="bg-white/[0.02] py-8 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center gap-8">
           <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-lg shadow-xl shadow-indigo-500/20">
                AS
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-[0.2em] font-bold mb-1">Founder & CEO</p>
                <p className="text-white font-black text-xl">Ashique Salam</p>
              </div>
           </div>
           <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="badge-premium !bg-violet-500/5 !text-violet-400 !border-violet-500/10">🎓 Student Creator</span>
              <span className="badge-premium !bg-indigo-500/5 !text-indigo-400 !border-indigo-500/10">⚡ CodeRoadMap Elite</span>
              <span className="badge-premium !bg-zinc-800/30 !text-zinc-400 !border-zinc-700/50">📍 Goalpara, Assam</span>
           </div>
        </div>
      </div>
    </div>
  );
}
