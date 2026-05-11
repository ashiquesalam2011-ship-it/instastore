'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Zap, MessageCircle, CreditCard, Palette, ShoppingBag, ArrowRight,
  Check, ChevronDown, ChevronUp, Globe, BarChart3, Shield,
  Star, Menu, X, Sparkles, Rocket, Users, TrendingUp, LayoutDashboard,
  Eye, Monitor, Smartphone, Layers, Package
} from 'lucide-react';
import { useState, useEffect } from 'react';

const features = [
  { icon: Globe, title: 'Store Link', desc: 'Get a professional link for your Instagram bio in seconds. No technical skills needed.' },
  { icon: ShoppingBag, title: 'Product Catalog', desc: 'Show your products with high-quality images, variants, and pricing.' },
  { icon: MessageCircle, title: 'WhatsApp Orders', desc: 'Direct WhatsApp ordering with customer details and product info.' },
  { icon: CreditCard, title: 'Easy Payments', desc: 'Accept UPI and online payments directly into your account.' },
  { icon: Palette, title: 'Custom Branding', desc: 'Control your store look. Upload logos and customize your colors.' },
  { icon: BarChart3, title: 'Store Analytics', desc: 'Track your growth with order history, visitor stats, and reports.' },
];

const pricingPlans = [
  {
    name: 'Basic',
    price: '499',
    desc: 'For small sellers',
    features: ['Store website link', 'Up to 20 products', 'WhatsApp orders', 'Standard branding'],
    cta: 'Start Selling',
    popular: false
  },
  {
    name: 'Growth',
    price: '1,499',
    desc: 'Most popular choice',
    features: ['Everything in Basic', 'Up to 50 products', 'Priority support', 'Custom branding'],
    cta: 'Scale Your Brand',
    popular: true
  },
  {
    name: 'Pro',
    price: '3,499',
    desc: 'For serious businesses',
    features: ['Everything in Growth', 'Unlimited products', 'Online UPI payments', 'Order management'],
    cta: 'Go Professional',
    popular: false
  }
];

const faqs = [
  { q: 'How quickly can I go live?', a: 'You can have your store ready in under 60 seconds. Just sign up, add a product, and share your link.' },
  { q: 'Is it mobile friendly?', a: 'Yes. Every Instant Store works perfectly on mobile phones, making it easy for your Instagram customers.' },
  { q: 'How do I handle payments?', a: 'On Basic and Growth plans, customers order via WhatsApp and pay you directly. On Pro, we support UPI payments.' },
  { q: 'Can I use my own domain?', a: 'Yes, Pro users can connect their own custom domains to their store.' },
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
    <div className="min-h-screen selection:bg-[#dc143c]/30 selection:text-white overflow-x-hidden bg-[#0d0404]">
      {/* Background Effect */}
      <div className="bg-mesh opacity-70" />

      {/* ── Navbar ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#0d0404]/90 backdrop-blur-2xl border-b border-[#dc143c]/10 py-3' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#dc143c] to-[#800000] flex items-center justify-center shadow-lg shadow-crimson-900/40 group-hover:scale-110 transition-transform">
              <Rocket size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Instant Store</span>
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
          <div className="md:hidden fixed inset-0 top-[73px] bg-[#0d0404] backdrop-blur-3xl border-t border-white/5 p-8 flex flex-col gap-6 animate-in slide-in-from-right duration-500 z-[100]">
            {['Features', 'Dashboard', 'Pricing', 'FAQ'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                onClick={() => setMobileMenu(false)} 
                className="text-2xl font-bold text-white py-2 border-b border-white/5"
              >
                {item}
              </a>
            ))}
            <div className="mt-auto flex flex-col gap-4">
              <Link href="/login" className="text-center text-xl font-bold py-4 border border-white/10 rounded-2xl text-white">Login</Link>
              <Link href="/signup" className="btn-primary w-full py-5 text-xl font-bold">Create Account</Link>
            </div>
          </div>
        )}
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative pt-40 pb-24 px-6">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-[#dc143c]/20 text-xs font-medium text-[#dc143c] mb-10 animate-fade-in bg-crimson-950/10">
            <Sparkles size={14} />
            <span>Used by 2,000+ sellers worldwide</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter leading-[0.9] animate-in slide-in-from-bottom-8 duration-700">
            Build Your <span className="text-accent-gradient">Online Store</span> <br />
            in Seconds
          </h1>

          <p className="text-lg sm:text-xl text-[#a8908a] max-w-2xl mx-auto mb-12 leading-relaxed font-medium animate-in slide-in-from-bottom-10 duration-700 delay-100">
            Turn your Instagram profile into a professional shop. 
            Easy to set up, beautiful design, and built for growth.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mb-24 animate-in slide-in-from-bottom-12 duration-700 delay-200">
            <Link href="/signup" className="btn-primary px-10 py-4 text-lg group w-full sm:w-auto">
              Start Your Store <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/login" className="btn-secondary px-10 py-4 text-lg w-full sm:w-auto border-[#dc143c]/20 hover:border-[#dc143c]/50">
              View Demo
            </Link>
          </div>
        </div>
      </section>

      {/* ── Dashboard Preview (NEW) ── */}
      <section id="dashboard" className="py-24 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
           <div className="text-center mb-16">
              <h2 className="text-4xl sm:text-6xl font-black text-white mb-6 tracking-tight">Powerful <span className="text-accent-gradient">Merchant Dashboard</span></h2>
              <p className="text-lg text-[#a8908a] font-medium max-w-2xl mx-auto">One place to manage your entire business. Control products, track orders, and design your store with ease.</p>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Dashboard Feature List */}
              <div className="lg:col-span-4 space-y-4">
                 {[
                   { icon: LayoutDashboard, title: 'Overview', desc: 'Real-time sales and visitor tracking.' },
                   { icon: Package, title: 'Inventory', desc: 'Manage unlimited products and variants.' },
                   { icon: Palette, title: 'Store Design', desc: 'Change colors, fonts, and banners.' },
                   { icon: CreditCard, title: 'Billing', desc: 'Simple plan management and upgrades.' }
                 ].map((item, i) => (
                   <div key={i} className="glass-card p-6 flex items-start gap-4 hover:border-[#dc143c]/40 transition-all cursor-default">
                      <div className="w-10 h-10 rounded-xl bg-[#dc143c]/10 flex items-center justify-center shrink-0 border border-[#dc143c]/20">
                         <item.icon size={18} className="text-[#dc143c]" />
                      </div>
                      <div>
                         <h4 className="text-white font-bold mb-1">{item.title}</h4>
                         <p className="text-xs text-[#a8908a] font-medium leading-relaxed">{item.desc}</p>
                      </div>
                   </div>
                 ))}
              </div>

              {/* Dashboard Image Mockup */}
              <div className="lg:col-span-8 relative group">
                 <div className="absolute inset-0 bg-gradient-to-br from-[#dc143c]/20 to-transparent blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                 <div className="relative glass-card p-2 sm:p-4 border-white/10 shadow-3xl overflow-hidden rounded-[2.5rem]">
                    <div className="bg-[#0d0404] rounded-[2rem] overflow-hidden border border-white/5 relative aspect-[16/10]">
                       <Image 
                          src="/premium_saas_dashboard_mockup_1778509028504.png" 
                          alt="Dashboard Preview" 
                          fill 
                          className="object-cover"
                        />
                        {/* Interactive HUD Elements */}
                        <div className="absolute top-8 left-8 p-4 glass rounded-2xl border-white/10 hidden md:block animate-bounce shadow-2xl">
                           <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center"><TrendingUp size={16} className="text-green-400" /></div>
                              <div>
                                 <p className="text-[10px] font-black text-zinc-500 uppercase">Daily Growth</p>
                                 <p className="text-sm font-bold text-white">+24.5%</p>
                              </div>
                           </div>
                        </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section id="features" className="py-32 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-left mb-20 max-w-3xl">
            <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tight">
              Everything You Need to <span className="text-accent-gradient">Sell Online</span>
            </h2>
            <p className="text-lg text-[#a8908a] font-medium">
              We give you the best tools to grow your business on social media.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div key={i} className="glass-card p-10 group hover:border-[#dc143c]/50">
                <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-8 border border-white/10 group-hover:bg-[#dc143c]/10 group-hover:border-[#dc143c]/30 transition-all duration-300">
                  <f.icon size={26} className="text-[#dc143c]" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">{f.title}</h3>
                <p className="text-[#a8908a] leading-relaxed font-medium">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl sm:text-6xl font-black text-white mb-6 tracking-tight">Simple Pricing. <span className="text-[#a8908a]">No Hidden Fees.</span></h2>
            <p className="text-lg text-[#a8908a] font-medium">Choose a plan that fits your business needs.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingPlans.map((p, i) => (
              <div key={i} className={`relative glass-card p-10 flex flex-col transition-all duration-500 ${p.popular ? 'border-[#dc143c] shadow-3xl shadow-crimson-900/10 scale-105 z-10' : 'hover:border-white/20'}`}>
                {p.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#dc143c] text-[10px] font-bold text-white uppercase tracking-widest">
                    Best Value
                  </div>
                )}
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-white mb-2">{p.name}</h3>
                  <p className="text-sm text-[#a8908a] font-medium">{p.desc}</p>
                </div>
                <div className="mb-10">
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-black text-white">₹{p.price}</span>
                    <span className="text-[#a8908a] font-medium">/mo</span>
                  </div>
                </div>
                <ul className="space-y-4 mb-12 flex-1">
                  {p.features.map((f, fi) => (
                    <li key={fi} className="flex items-center gap-3 text-[#f5f5dc] font-medium text-sm">
                      <div className="w-5 h-5 rounded-full bg-[#dc143c]/10 flex items-center justify-center shrink-0">
                        <Check size={12} className="text-[#dc143c]" />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-4 rounded-xl font-bold transition-all ${p.popular ? 'btn-primary' : 'btn-secondary'}`}>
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
          <h2 className="text-4xl font-black text-white mb-12 text-center tracking-tight">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="glass-card !bg-white/[0.02] border-white/5 overflow-hidden transition-all duration-300 hover:border-[#dc143c]/30"
              >
                <button
                  className="w-full flex items-center justify-between p-8 text-left group"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="text-lg font-bold text-[#f5f5dc] group-hover:text-white transition-colors">{faq.q}</span>
                  <div className={`transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`}>
                    <ChevronDown size={20} className="text-[#a8908a]" />
                  </div>
                </button>
                {openFaq === i && (
                  <div className="px-8 pb-8 text-[#a8908a] font-medium leading-relaxed animate-in fade-in slide-in-from-top-2">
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
          <div className="relative glass-card p-12 md:p-24 overflow-hidden text-center rounded-[3rem] border-[#dc143c]/20">
            <div className="absolute inset-0 bg-gradient-to-br from-[#dc143c]/20 via-transparent to-[#daa520]/10 -z-10" />
            <h2 className="text-4xl md:text-7xl font-black text-white mb-8 tracking-tighter leading-none">
              Ready to grow your <br /> <span className="text-accent-gradient">online brand?</span>
            </h2>
            <p className="text-xl text-[#a8908a] mb-12 max-w-2xl mx-auto font-medium">
              Join thousands of sellers who have already turned their social media profiles into high-performance shops.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link href="/signup" className="btn-primary px-12 py-5 text-xl font-bold">
                Get Your Store Link
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-20 px-6 border-t border-white/5 bg-[#0a0303]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
            <div className="col-span-1 md:col-span-2">
               <Link href="/" className="flex items-center gap-3 mb-8">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#dc143c] to-[#a00020] flex items-center justify-center shadow-lg shadow-crimson-900/40">
                  <Rocket size={16} className="text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight text-white">Instant Store</span>
              </Link>
              <p className="text-[#a8908a] max-w-sm font-medium leading-relaxed">
                The world&apos;s easiest way to sell on social media.
                Built in Assam, India for everyone.
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Product</h4>
              <ul className="space-y-4">
                <li><a href="#features" className="text-[#a8908a] hover:text-white transition-colors">Features</a></li>
                <li><a href="#dashboard" className="text-[#a8908a] hover:text-white transition-colors">Dashboard</a></li>
                <li><a href="#pricing" className="text-[#a8908a] hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#faq" className="text-[#a8908a] hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Connect</h4>
              <ul className="space-y-4">
                <li><a href="https://www.instagram.com/rozedar_dada/" target="_blank" className="text-[#a8908a] hover:text-white transition-colors">Instagram</a></li>
                <li><a href="https://wa.me/917002386345" target="_blank" className="text-[#a8908a] hover:text-white transition-colors">WhatsApp</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-sm text-zinc-600">© 2026 Instant Store. All rights reserved.</p>
            <div className="flex items-center gap-8">
              <span className="text-sm text-zinc-600 hover:text-zinc-400 cursor-pointer">Privacy Policy</span>
              <span className="text-sm text-zinc-600 hover:text-zinc-400 cursor-pointer">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ── Founder Info Strip ── */}
      <div className="bg-[#1a0505] py-8 px-6 border-t border-[#dc143c]/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center gap-8">
           <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#dc143c] to-[#a00020] flex items-center justify-center text-white font-bold text-lg shadow-xl shadow-crimson-900/20 border border-white/10">
                AS
              </div>
              <div>
                <p className="text-xs text-[#dc143c] uppercase tracking-widest font-bold mb-1">Founder</p>
                <p className="text-white font-bold text-xl">Ashique Salam</p>
              </div>
           </div>
           <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="badge-premium !bg-[#dc143c]/5 !text-[#dc143c] !border-[#dc143c]/20">🎓 Student Creator</span>
              <span className="badge-premium !bg-[#daa520]/5 !text-[#daa520] !border-[#daa520]/20">⚡ CodeRoadMap Elite</span>
              <span className="badge-premium !bg-white/[0.03] !text-[#a8908a] !border-white/10">📍 Assam, India</span>
           </div>
        </div>
      </div>
    </div>
  );
}
