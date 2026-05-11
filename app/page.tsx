'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Zap, MessageCircle, CreditCard, Palette, ShoppingBag, ArrowRight,
  Check, ChevronDown, ChevronUp, Globe, BarChart3, Shield,
  Star, Menu, X, Sparkles, Users, TrendingUp, LayoutDashboard,
  Eye, Monitor, Smartphone, Layers, Package
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { getPlatformSettings } from '@/lib/admin-operations';

const features = [
  { icon: Globe, title: 'Store Link', desc: 'Professional link for your bio.' },
  { icon: ShoppingBag, title: 'Catalog', desc: 'Show your products with style.' },
  { icon: MessageCircle, title: 'WhatsApp', desc: 'Direct ordering to your chat.' },
  { icon: CreditCard, title: 'Payments', desc: 'Accept UPI directly.' },
  { icon: Palette, title: 'Branding', desc: 'Upload logos and colors.' },
  { icon: BarChart3, title: 'Analytics', desc: 'Track your growth daily.' },
];

const pricingPlans = [
  {
    name: 'Basic',
    price: '499',
    desc: 'Small sellers',
    features: ['Store link', '20 products', 'WhatsApp orders'],
    cta: 'Start',
    popular: false
  },
  {
    name: 'Growth',
    price: '1,499',
    desc: 'Most popular',
    features: ['50 products', 'Priority support', 'Custom branding'],
    cta: 'Scale',
    popular: true
  },
  {
    name: 'Pro',
    price: '3,499',
    desc: 'Professional',
    features: ['Unlimited', 'UPI payments', 'Order mgmt'],
    cta: 'Go Pro',
    popular: false
  }
];

const faqs = [
  { q: 'How quickly can I go live?', a: 'Under 60 seconds. Sign up, add product, share link.' },
  { q: 'Is it mobile friendly?', a: 'Yes. Works perfectly on all mobile phones.' },
  { q: 'How do I handle payments?', a: 'Directly via WhatsApp or UPI on Pro plan.' },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [platformSettings, setPlatformSettings] = useState<any>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      const data = await getPlatformSettings();
      setPlatformSettings(data);
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen selection:bg-[#dc143c]/30 selection:text-white overflow-x-hidden bg-[#0d0404]">
      {/* Background Effect */}
      <div className="bg-mesh opacity-70" />

      {/* ── Navbar ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#0d0404]/90 backdrop-blur-2xl border-b border-[#dc143c]/10 py-2' : 'bg-transparent py-4 md:py-6'}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <Image 
              src="/instantstore logo.png" 
              alt="Instant Store Logo" 
              width={40} 
              height={40} 
              className="rounded-xl shadow-lg shadow-crimson-900/20 group-hover:scale-110 transition-transform"
            />
            <span className="text-lg md:text-xl font-bold tracking-tight text-white">Instant Store</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-10">
            {['Features', 'Dashboard', 'Pricing', 'FAQ'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                className="text-sm font-medium text-[#a8908a] hover:text-[#f5f5dc] transition-colors"
              >
                {item}
              </a>
            ))}
            <div className="w-px h-5 bg-white/10 mx-2" />
            <Link href="/login" className="text-sm font-semibold text-white hover:text-[#dc143c]">Login</Link>
            <Link href="/signup" className="btn-primary px-8 py-3.5 text-sm">Get Started</Link>
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden text-white p-2" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenu && (
          <div className="md:hidden fixed inset-0 top-[61px] bg-[#0d0404] backdrop-blur-3xl border-t border-white/5 p-6 flex flex-col gap-4 animate-in slide-in-from-right duration-500 z-[100]">
            {['Features', 'Dashboard', 'Pricing', 'FAQ'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                onClick={() => setMobileMenu(false)} 
                className="text-xl font-bold text-white py-3 border-b border-white/5"
              >
                {item}
              </a>
            ))}
            <div className="mt-auto flex flex-col gap-3">
              <Link href="/login" className="text-center text-lg font-bold py-3 border border-white/10 rounded-xl text-white">Login</Link>
              <Link href="/signup" className="btn-primary w-full py-4 text-lg font-bold">Create Account</Link>
            </div>
          </div>
        )}
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative pt-32 md:pt-40 pb-16 md:pb-24 px-4 md:px-6">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-[#dc143c]/20 text-[10px] md:text-xs font-medium text-[#dc143c] mb-8 animate-fade-in bg-crimson-950/10">
            <Sparkles size={12} />
            <span>Used by 2,000+ sellers worldwide</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-white mb-6 md:mb-8 tracking-tighter leading-[1] md:leading-[0.9] animate-in slide-in-from-bottom-8 duration-700">
            Build Your <span className="text-accent-gradient">Online Store</span> <br className="hidden md:block" />
            in Seconds
          </h1>

          <p className="text-base md:text-xl text-[#a8908a] max-w-2xl mx-auto mb-10 md:mb-12 leading-relaxed font-medium animate-in slide-in-from-bottom-10 duration-700 delay-100 px-4">
            Turn your Instagram profile into a professional shop. 
            Easy to set up, beautiful design, and built for growth.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-5 mb-16 md:mb-24 animate-in slide-in-from-bottom-12 duration-700 delay-200">
            <Link href="/signup" className="btn-primary px-8 md:px-10 py-4 text-base md:text-lg group w-full sm:w-auto">
              Start Your Store <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/login" className="btn-secondary px-8 md:px-10 py-4 text-base md:text-lg w-full sm:w-auto border-[#dc143c]/20 hover:border-[#dc143c]/50">
              View Demo
            </Link>
          </div>
        </div>
      </section>

      {/* ── Dashboard Preview ── */}
      <section id="dashboard" className="py-16 md:py-24 px-4 md:px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
           <div className="text-center mb-12 md:mb-16">
              <h2 className="text-3xl sm:text-6xl font-black text-white mb-4 md:mb-6 tracking-tight">Merchant <span className="text-accent-gradient">Dashboard</span></h2>
              <p className="text-sm md:text-lg text-[#a8908a] font-medium max-w-2xl mx-auto">One place to manage your entire business. Control products, track orders, and design your store.</p>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-center">
              {/* Feature List - 2 Columns on Mobile */}
              <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3 md:gap-4">
                 {[
                   { icon: LayoutDashboard, title: 'Overview', desc: 'Sales tracking.' },
                   { icon: Package, title: 'Inventory', desc: 'Product mgmt.' },
                   { icon: Palette, title: 'Design', desc: 'Brand control.' },
                   { icon: CreditCard, title: 'Billing', desc: 'Plan upgrades.' }
                 ].map((item, i) => (
                   <div key={i} className="glass-card p-4 md:p-6 flex flex-col lg:flex-row items-center lg:items-start gap-2 md:gap-4 text-center lg:text-left hover:border-[#dc143c]/40 transition-all cursor-default">
                      <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#dc143c]/10 flex items-center justify-center shrink-0 border border-[#dc143c]/20">
                         <item.icon size={16} className="text-[#dc143c]" />
                      </div>
                      <div>
                         <h4 className="text-xs md:text-sm font-bold text-white mb-0.5 md:mb-1">{item.title}</h4>
                         <p className="text-[10px] md:text-xs text-[#a8908a] font-medium leading-relaxed">{item.desc}</p>
                      </div>
                   </div>
                 ))}
              </div>

              {/* Mockup */}
              <div className="lg:col-span-8 relative group">
                 <div className="relative glass-card p-1.5 md:p-4 border-white/10 shadow-3xl overflow-hidden rounded-[1.5rem] md:rounded-[2.5rem]">
                    <div className="bg-[#0d0404] rounded-[1.2rem] md:rounded-[2rem] overflow-hidden border border-white/5 relative aspect-[16/10]">
                       <Image 
                          src={platformSettings?.dashboardPreview || "/premium_saas_dashboard_mockup_1778509028504.png"} 
                          alt="Dashboard Preview" 
                          fill 
                          className="object-cover"
                        />
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* ── Features Grid - 2 per line on mobile ── */}
      <section id="features" className="py-20 md:py-32 px-4 md:px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center md:text-left mb-12 md:mb-20 max-w-3xl">
            <h2 className="text-3xl sm:text-5xl font-black text-white mb-4 md:mb-6 tracking-tight">
              Sell on <span className="text-accent-gradient">Instagram</span>
            </h2>
            <p className="text-sm md:text-lg text-[#a8908a] font-medium">
              We give you the best tools to grow your business.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8">
            {features.map((f, i) => (
              <div key={i} className="glass-card p-5 md:p-10 group hover:border-[#dc143c]/50 text-center md:text-left">
                <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-white/5 flex items-center justify-center mx-auto md:mx-0 mb-4 md:mb-8 border border-white/10 group-hover:bg-[#dc143c]/10 group-hover:border-[#dc143c]/30 transition-all duration-300">
                  <f.icon size={20} className="text-[#dc143c] md:text-[#dc143c]" />
                </div>
                <h3 className="text-sm md:text-2xl font-bold text-white mb-2 md:mb-4">{f.title}</h3>
                <p className="text-[10px] md:text-base text-[#a8908a] leading-relaxed font-medium">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-16 md:py-32 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-20">
            <h2 className="text-3xl md:text-6xl font-black text-white mb-4 tracking-tight">Simple Pricing</h2>
            <p className="text-sm md:text-lg text-[#a8908a] font-medium">No hidden fees.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {pricingPlans.map((p, i) => (
              <div key={i} className={`relative glass-card p-6 md:p-10 flex flex-col transition-all duration-500 ${p.popular ? 'border-[#dc143c] shadow-3xl shadow-crimson-900/10 md:scale-105 z-10' : 'hover:border-white/20'}`}>
                {p.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#dc143c] text-[8px] font-bold text-white uppercase tracking-widest">
                    Best Value
                  </div>
                )}
                <div className="mb-6 md:mb-8">
                  <h3 className="text-lg md:text-2xl font-bold text-white mb-1">{p.name}</h3>
                  <p className="text-xs text-[#a8908a] font-medium">{p.desc}</p>
                </div>
                <div className="mb-8 md:mb-10">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl md:text-5xl font-black text-white">₹{p.price}</span>
                    <span className="text-xs md:text-sm text-[#a8908a] font-medium">/mo</span>
                  </div>
                </div>
                <ul className="space-y-3 md:space-y-4 mb-8 md:mb-12 flex-1">
                  {p.features.map((f, fi) => (
                    <li key={fi} className="flex items-center gap-2 md:gap-3 text-[#f5f5dc] font-medium text-[10px] md:text-sm">
                      <Check size={12} className="text-[#dc143c] shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-3 md:py-4 rounded-xl font-bold text-sm md:text-base transition-all ${p.popular ? 'btn-primary' : 'btn-secondary'}`}>
                  {p.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-16 md:py-32 px-4 md:px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-black text-white mb-8 md:mb-12 text-center tracking-tight">FAQ</h2>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="glass-card !bg-white/[0.02] border-white/5 overflow-hidden transition-all duration-300">
                <button
                  className="w-full flex items-center justify-between p-5 md:p-8 text-left group"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="text-sm md:text-lg font-bold text-[#f5f5dc]">{faq.q}</span>
                  <div className={`transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`}>
                    <ChevronDown size={16} className="text-[#a8908a]" />
                  </div>
                </button>
                {openFaq === i && (
                  <div className="px-5 md:px-8 pb-5 md:pb-8 text-[10px] md:text-base text-[#a8908a] font-medium leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-16 md:py-20 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="relative glass-card p-10 md:p-24 overflow-hidden text-center rounded-[2rem] md:rounded-[3rem] border-[#dc143c]/20">
            <h2 className="text-3xl md:text-7xl font-black text-white mb-6 md:mb-8 tracking-tighter leading-tight">
              Ready to grow your <br /> <span className="text-accent-gradient">online brand?</span>
            </h2>
            <Link href="/signup" className="btn-primary px-10 md:px-12 py-4 md:py-5 text-base md:text-xl font-bold">
              Get Your Store Link
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-12 md:py-20 px-4 md:px-6 border-t border-white/5 bg-[#0a0303]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-16 mb-12 md:mb-20 text-center md:text-left">
            <div className="col-span-1 md:col-span-2">
               <Link href="/" className="flex items-center justify-center md:justify-start gap-3 mb-6">
                <Image 
                  src="/instantstore logo.png" 
                  alt="Instant Store Logo" 
                  width={32} 
                  height={32} 
                  className="rounded-lg shadow-lg shadow-crimson-900/20"
                />
                <span className="text-xl font-bold tracking-tight text-white">Instant Store</span>
              </Link>
              <p className="text-xs md:text-base text-[#a8908a] max-w-sm mx-auto md:mx-0 font-medium leading-relaxed">
                Easiest way to sell on social media.
                Built in Assam, India.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h4 className="text-white font-bold mb-2">Product</h4>
              <a href="#features" className="text-xs md:text-base text-[#a8908a] hover:text-white transition-colors">Features</a>
              <a href="#dashboard" className="text-xs md:text-base text-[#a8908a] hover:text-white transition-colors">Dashboard</a>
            </div>
            <div className="flex flex-col gap-4">
              <h4 className="text-white font-bold mb-2">Connect</h4>
              <a href="https://www.instagram.com/rozedar_dada/" target="_blank" className="text-xs md:text-base text-[#a8908a] hover:text-white transition-colors">Instagram</a>
              <a href="https://wa.me/917002386345" target="_blank" className="text-xs md:text-base text-[#a8908a] hover:text-white transition-colors">WhatsApp</a>
            </div>
          </div>
        </div>
      </footer>

      {/* ── Founder Info Strip ── */}
      <div className="bg-[#1a0505] py-8 px-4 md:px-6 border-t border-[#dc143c]/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br from-[#dc143c] to-[#a00020] flex items-center justify-center text-white font-bold text-lg shadow-xl shadow-crimson-900/20 border border-white/10">
                AS
              </div>
              <div>
                <p className="text-[8px] md:text-xs text-[#dc143c] uppercase tracking-widest font-bold mb-0.5">Founder</p>
                <p className="text-white font-bold text-lg md:text-xl">Ashique Salam</p>
              </div>
           </div>
           <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
              <span className="badge-premium !py-1.5 !px-3 !text-[8px] md:text-[10px] !bg-[#dc143c]/5 !text-[#dc143c] !border-[#dc143c]/20">🎓 Student Creator</span>
              <span className="badge-premium !py-1.5 !px-3 !text-[8px] md:text-[10px] !bg-[#daa520]/5 !text-[#daa520] !border-[#daa520]/20">⚡ CodeRoadMap Elite</span>
              <span className="badge-premium !py-1.5 !px-3 !text-[8px] md:text-[10px] !bg-white/[0.03] !text-[#a8908a] !border-white/10">📍 Assam, India</span>
           </div>
        </div>
      </div>
    </div>
  );
}
