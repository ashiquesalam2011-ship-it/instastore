'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Zap, MessageCircle, CreditCard, Palette, ShoppingBag, ArrowRight,
  Check, ChevronDown, ChevronUp, Globe, BarChart3, Shield,
  Star, Menu, X, Sparkles, Rocket, Users, TrendingUp, Gem
} from 'lucide-react';
import { useState, useEffect } from 'react';

const features = [
  { icon: Globe, title: 'Elite Store Link', desc: 'Secure a professional, high-status link for your Instagram bio in seconds. No technical expertise required.' },
  { icon: ShoppingBag, title: 'Luxury Catalog', desc: 'Display your collection with high-resolution imagery, smooth variants, and dynamic pricing.' },
  { icon: MessageCircle, title: 'WhatsApp Concierge', desc: 'Direct-to-WhatsApp ordering flow with pre-filled details for a seamless concierge experience.' },
  { icon: CreditCard, title: 'Elite Payments', desc: 'Accept UPI and online payments directly. Integrated with premium payment gateways for your security.' },
  { icon: Palette, title: 'Bespoke Identity', desc: 'Complete control over your brand aesthetic. Upload logos, define palettes, and express your unique vision.' },
  { icon: BarChart3, title: 'Strategic Insights', desc: 'Monitor your empire with detailed order tracking, visitor intelligence, and revenue reports.' },
];

const pricingPlans = [
  {
    name: 'Essential',
    price: '499',
    desc: 'For emerging curators',
    features: ['Elite store link', 'Up to 20 products', 'WhatsApp concierge', 'Standard branding'],
    cta: 'Begin Journey',
    popular: false
  },
  {
    name: 'Ascend',
    price: '1,499',
    desc: 'Most prestigious choice',
    features: ['Everything in Essential', 'Up to 50 products', 'Priority support', 'Advanced customization'],
    cta: 'Elevate Brand',
    popular: true
  },
  {
    name: 'Apex',
    price: '3,499',
    desc: 'For serious entrepreneurs',
    features: ['Everything in Ascend', 'Unlimited collection', 'Direct UPI payments', 'Advanced Sales CRM'],
    cta: 'Go Professional',
    popular: false
  }
];

const faqs = [
  { q: 'How quickly can I launch?', a: 'You can have your luxury storefront live in under 60 seconds. Simply register, curate your products, and share your unique link.' },
  { q: 'Is the experience mobile-optimized?', a: 'Every Instant Store is engineered with a mobile-first philosophy, ensuring an editorial-grade experience for your social media audience.' },
  { q: 'How are transactions handled?', a: 'On Essential and Ascend plans, orders flow through WhatsApp for direct engagement. The Apex plan offers fully integrated UPI payment processing.' },
  { q: 'Can I use a custom domain?', a: 'Yes, Apex members can integrate their own custom domains for a completely white-labeled, high-end experience.' },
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
    <div className="min-h-screen selection:bg-[#dc143c]/30 selection:text-white overflow-x-hidden">
      {/* Background Effect */}
      <div className="bg-mesh opacity-70" />

      {/* ── Navbar ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#0d0404]/90 backdrop-blur-2xl border-b border-[#dc143c]/10 py-3' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#dc143c] to-[#800000] flex items-center justify-center shadow-lg shadow-crimson-900/40 group-hover:rotate-6 transition-transform">
              <Rocket size={22} className="text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-white leading-none">Instant Store</span>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#dc143c] mt-1">Commerce Elite</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-10">
            {['Features', 'Pricing', 'FAQ'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                className="text-sm font-bold text-[#a8908a] hover:text-[#f5f5dc] transition-colors tracking-wide uppercase"
              >
                {item}
              </a>
            ))}
            <div className="w-px h-5 bg-white/10 mx-2" />
            <Link href="/login" className="text-sm font-black text-white hover:text-[#dc143c] transition-colors uppercase tracking-widest">Login</Link>
            <Link href="/signup" className="btn-primary px-8 py-3.5 text-xs uppercase tracking-widest">Join Elite</Link>
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden text-white p-2" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenu && (
          <div className="md:hidden fixed inset-0 top-[73px] bg-[#0d0404] backdrop-blur-3xl border-t border-white/5 p-8 flex flex-col gap-6 animate-in slide-in-from-right duration-500 z-[100]">
            {['Features', 'Pricing', 'FAQ'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                onClick={() => setMobileMenu(false)} 
                className="text-3xl font-black text-white py-2 border-b border-white/5"
              >
                {item}
              </a>
            ))}
            <div className="mt-auto flex flex-col gap-4">
              <Link href="/login" className="text-center text-xl font-black py-4 border border-white/10 rounded-2xl">Login</Link>
              <Link href="/signup" className="btn-primary w-full py-5 text-xl font-black">Get Started</Link>
            </div>
          </div>
        )}
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative pt-40 pb-24 px-6">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full glass border border-[#dc143c]/20 text-[10px] sm:text-xs font-black text-[#dc143c] mb-12 animate-fade-in uppercase tracking-[0.2em] bg-crimson-950/10">
            <Gem size={14} className="animate-pulse" />
            <span>Defining the Luxury Standard of Digital Trade</span>
          </div>

          <h1 className="text-6xl sm:text-7xl md:text-9xl font-black text-white mb-10 tracking-tighter leading-[0.85] animate-in slide-in-from-bottom-8 duration-700">
            The <span className="text-accent-gradient">Sovereign</span> <br />
            Commerce Era
          </h1>

          <p className="text-xl sm:text-2xl text-[#a8908a] max-w-3xl mx-auto mb-14 leading-relaxed font-bold animate-in slide-in-from-bottom-10 duration-700 delay-100">
            Elevate your social media presence into a high-converting editorial storefront. 
            Crafted for curators, engineered for growth, designed for prestige.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-24 animate-in slide-in-from-bottom-12 duration-700 delay-200">
            <Link href="/signup" className="btn-primary px-12 py-5 text-xl font-black group w-full sm:w-auto">
              Launch Store <ArrowRight size={22} className="group-hover:translate-x-2 transition-transform" />
            </Link>
            <Link href="/login" className="btn-secondary px-12 py-5 text-xl font-black w-full sm:w-auto border-[#dc143c]/20 hover:border-[#dc143c]/50">
              Explore Demo
            </Link>
          </div>

          {/* Hero Visual */}
          <div className="relative max-w-6xl mx-auto mt-16 p-4 rounded-[3rem] glass border border-white/10 shadow-3xl group overflow-hidden">
            <div className="absolute -top-20 -left-20 w-80 h-80 bg-[#dc143c]/20 blur-[150px] rounded-full animate-pulse" />
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-[#daa520]/10 blur-[150px] rounded-full animate-pulse delay-1000" />
            <div className="overflow-hidden rounded-[2rem] aspect-[16/9] relative border border-white/5">
               <Image 
                src="/premium_saas_dashboard_mockup_1778509028504.png" 
                alt="Instant Store Elite Terminal" 
                fill 
                className="object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0404]/80 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section id="features" className="py-40 px-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#dc143c]/10 blur-[180px] -translate-x-1/2" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-left mb-24 max-w-4xl">
            <div className="text-[#dc143c] font-black uppercase tracking-[0.3em] text-xs mb-4">Infrastructure</div>
            <h2 className="text-5xl sm:text-7xl font-black text-white mb-8 tracking-tight leading-[0.9]">
              Precision <span className="text-accent-gradient">Crafted</span> <br /> 
              for Professionals
            </h2>
            <p className="text-xl text-[#a8908a] font-bold max-w-2xl leading-relaxed">
              We provide the elite architecture. You provide the artistic vision. 
              Together, we manifest your commercial legacy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div key={i} className="glass-card p-12 group hover:border-[#dc143c]/50">
                <div className="w-16 h-16 rounded-[1.25rem] bg-white/[0.03] flex items-center justify-center mb-10 border border-white/5 group-hover:bg-[#dc143c]/10 group-hover:border-[#dc143c]/30 transition-all duration-500">
                  <f.icon size={30} className="text-[#dc143c] group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-2xl font-black text-white mb-5 tracking-tight">{f.title}</h3>
                <p className="text-[#a8908a] leading-relaxed font-bold text-base">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Social Proof ── */}
      <section className="py-24 border-y border-white/5 bg-[#1a0a0a]/50 backdrop-blur-3xl overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-[10px] font-black uppercase tracking-[0.5em] text-[#dc143c] mb-12">Trusted by the Avant-Garde</p>
          <div className="flex flex-wrap items-center justify-center gap-12 md:gap-32 opacity-40 grayscale hover:grayscale-0 transition-all duration-1000">
             <div className="text-2xl font-black text-white tracking-[0.3em]">MODERNA</div>
             <div className="text-2xl font-black text-white tracking-[0.3em] italic">VOGUE</div>
             <div className="text-2xl font-black text-white tracking-[0.3em]">LUMINA</div>
             <div className="text-2xl font-black text-white tracking-[0.3em]">AETHER</div>
             <div className="text-2xl font-black text-white tracking-[0.3em] italic">ELITE</div>
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-40 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <div className="text-[#dc143c] font-black uppercase tracking-[0.3em] text-xs mb-4">Investment</div>
            <h2 className="text-5xl sm:text-8xl font-black text-white mb-8 tracking-tighter leading-none">Membership Tiers</h2>
            <p className="text-xl text-[#a8908a] font-bold">Invest in a foundation that grows with your ambition.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {pricingPlans.map((p, i) => (
              <div key={i} className={`relative glass-card p-12 flex flex-col transition-all duration-500 ${p.popular ? 'border-[#dc143c] shadow-3xl shadow-crimson-900/20 scale-105 z-10 bg-crimson-950/5' : 'hover:border-white/20'}`}>
                {p.popular && (
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-6 py-1.5 rounded-full bg-[#dc143c] text-[10px] font-black text-white uppercase tracking-[0.3em] shadow-lg shadow-crimson-900/50">
                    Elite Standard
                  </div>
                )}
                <div className="mb-10">
                  <h3 className="text-3xl font-black text-white mb-3 tracking-tight">{p.name}</h3>
                  <p className="text-sm text-[#a8908a] font-bold uppercase tracking-widest">{p.desc}</p>
                </div>
                <div className="mb-12">
                  <div className="flex items-baseline gap-2">
                    <span className="text-6xl font-black text-white tracking-tighter">₹{p.price}</span>
                    <span className="text-[#a8908a] font-black text-xl">/mo</span>
                  </div>
                </div>
                <ul className="space-y-6 mb-16 flex-1">
                  {p.features.map((f, fi) => (
                    <li key={fi} className="flex items-center gap-4 text-[#f5f5dc] font-bold text-base">
                      <div className="w-6 h-6 rounded-full bg-[#dc143c]/10 flex items-center justify-center shrink-0 border border-[#dc143c]/20">
                        <Check size={14} className="text-[#dc143c]" />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-5 rounded-2xl font-black text-lg transition-all duration-300 ${p.popular ? 'btn-primary' : 'btn-secondary'}`}>
                  {p.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-40 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-20">
             <div className="text-[#dc143c] font-black uppercase tracking-[0.3em] text-xs mb-4">Concierge</div>
             <h2 className="text-5xl font-black text-white tracking-tight">Common Inquiries</h2>
          </div>
          <div className="space-y-6">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="glass-card !bg-white/[0.02] border-white/5 overflow-hidden transition-all duration-500 hover:border-[#dc143c]/30"
              >
                <button
                  className="w-full flex items-center justify-between p-10 text-left group"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="text-xl font-black text-[#f5f5dc] group-hover:text-white transition-colors">{faq.q}</span>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${openFaq === i ? 'rotate-180 bg-[#dc143c] text-white' : 'bg-white/5 text-[#a8908a]'}`}>
                    <ChevronDown size={24} />
                  </div>
                </button>
                {openFaq === i && (
                  <div className="px-10 pb-10 text-[#a8908a] font-bold text-lg leading-relaxed animate-in fade-in slide-in-from-top-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="relative glass-card p-16 md:p-32 overflow-hidden text-center rounded-[4rem] border-[#dc143c]/30 group">
            <div className="absolute inset-0 bg-gradient-to-br from-[#dc143c]/20 via-transparent to-[#daa520]/10 -z-10 transition-transform duration-1000 group-hover:scale-110" />
            <h2 className="text-5xl md:text-8xl font-black text-white mb-10 tracking-tighter leading-[0.8]">
              Begin Your <br /> <span className="text-accent-gradient">Sovereign</span> Journey
            </h2>
            <p className="text-xl md:text-2xl text-[#a8908a] mb-16 max-w-3xl mx-auto font-bold leading-relaxed">
              Join the elite circle of merchants who have manifested their social presence into a global commercial empire.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-10">
              <Link href="/signup" className="btn-primary px-16 py-6 text-2xl font-black shadow-2xl shadow-crimson-900/50">
                Claim My Territory
              </Link>
              <div className="flex -space-x-4">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="w-14 h-14 rounded-full border-4 border-[#0d0404] bg-[#1a0a0a] flex items-center justify-center overflow-hidden shadow-xl">
                    <div className="w-full h-full bg-gradient-to-br from-[#dc143c]/40 to-transparent flex items-center justify-center text-[10px] font-black text-[#dc143c]">ELITE</div>
                  </div>
                ))}
                <div className="w-14 h-14 rounded-full border-4 border-[#0d0404] bg-[#dc143c] flex items-center justify-center text-xs font-black text-white shadow-xl">
                  +2K
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-32 px-6 border-t border-white/5 bg-[#0a0303]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-20 mb-32">
            <div className="col-span-1 md:col-span-2">
               <Link href="/" className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#dc143c] to-[#a00020] flex items-center justify-center shadow-lg shadow-crimson-900/40">
                  <Rocket size={24} className="text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-black tracking-tight text-white leading-none">Instant Store</span>
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#dc143c] mt-1.5">Commerce Elite</span>
                </div>
              </Link>
              <p className="text-[#a8908a] max-w-sm font-bold text-lg leading-relaxed opacity-60">
                Manifesting the future of social commerce with precise engineering and aesthetic excellence.
                Crafted in Assam, India for the global elite.
              </p>
            </div>
            <div>
              <h4 className="text-white font-black uppercase tracking-widest text-xs mb-10">Architecture</h4>
              <ul className="space-y-6">
                {['Features', 'Pricing', 'Concierge'].map(item => (
                  <li key={item}><a href="#" className="text-[#a8908a] font-bold text-base hover:text-[#dc143c] transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-black uppercase tracking-widest text-xs mb-10">Empire</h4>
              <ul className="space-y-6">
                {['Network', 'Identity', 'Support'].map(item => (
                  <li key={item}><a href="#" className="text-[#a8908a] font-bold text-base hover:text-[#dc143c] transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
            <p className="text-sm font-bold text-zinc-600 tracking-wide uppercase">© 2026 INSTANT STORE. ALL RIGHTS RESERVED.</p>
            <div className="flex items-center gap-10">
              <span className="text-xs font-bold text-zinc-600 hover:text-[#dc143c] cursor-pointer tracking-widest uppercase transition-colors">Privacy Protocol</span>
              <span className="text-xs font-bold text-zinc-600 hover:text-[#dc143c] cursor-pointer tracking-widest uppercase transition-colors">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ── Founder Info Strip ── */}
      <div className="bg-[#1a0505] py-12 px-6 border-t border-[#dc143c]/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
           <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-[#dc143c] to-[#a00020] flex items-center justify-center text-white font-black text-2xl shadow-2xl shadow-crimson-900/40 border border-white/10">
                AS
              </div>
              <div>
                <p className="text-[10px] text-[#dc143c] uppercase tracking-[0.3em] font-black mb-1.5">Architect & Visionary</p>
                <p className="text-white font-black text-2xl tracking-tight">Ashique Salam</p>
              </div>
           </div>
           <div className="flex flex-wrap items-center justify-center gap-4">
              <span className="badge-premium !bg-[#dc143c]/5 !text-[#dc143c] !border-[#dc143c]/20">🎓 Scholar Creator</span>
              <span className="badge-premium !bg-[#daa520]/5 !text-[#daa520] !border-[#daa520]/20">⚡ CodeRoadMap Elite</span>
              <span className="badge-premium !bg-white/[0.03] !text-[#a8908a] !border-white/10">📍 Assam, India</span>
           </div>
        </div>
      </div>
    </div>
  );
}
