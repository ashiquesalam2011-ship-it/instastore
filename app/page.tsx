import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  Zap, MessageCircle, CreditCard, Palette, ShoppingBag, ArrowRight,
  Check, Globe, BarChart3, Star, Sparkles
} from 'lucide-react';
import { Navbar, DashboardPreview, FaqSection } from './components/landing-components';

export const metadata: Metadata = {
  title: "Instant Store — Easiest Instagram & WhatsApp Store Builder",
  description: "Create your shoppable Instagram bio link and WhatsApp catalog in 60 seconds. Direct UPI payments, order notifications, and zero coding required.",
  keywords: "instagram store builder, whatsapp catalog creator, link in bio store, sell on instagram india, direct upi storefront",
};

const features = [
  { icon: Globe, title: 'Bio Link Storefront', desc: 'A professional, conversion-optimized catalog link for your Instagram and social media bios.' },
  { icon: ShoppingBag, title: 'Digital Catalog', desc: 'Display your products in a premium, editorial-grade catalog that looks beautiful on any device.' },
  { icon: MessageCircle, title: 'WhatsApp Ordering', desc: 'Orders are sent directly to your WhatsApp with full customer and product details in one click.' },
  { icon: CreditCard, title: 'Direct UPI Payments', desc: 'Accept customer payments instantly to your own UPI ID with 0% transaction fees.' },
  { icon: Palette, title: 'Brand Customization', desc: 'Personalize your shop by uploading your logo, banner, and setting custom colors.' },
  { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Track store visits, product clicks, and sales trends to measure your business growth.' },
];

const pricingPlans = [
  {
    name: 'Basic',
    price: '499',
    desc: 'Perfect for small home business setups starting out.',
    features: ['Store Link for Bio', '20 Product Listings', 'WhatsApp Ordering Support'],
    cta: 'Start Free Trial',
    popular: false
  },
  {
    name: 'Growth',
    price: '1,499',
    desc: 'Designed for growing social sellers needing more volume.',
    features: ['50 Product Listings', 'Priority Email Support', 'Custom Store Branding', 'Featured Hot Products'],
    cta: 'Scale Your Brand',
    popular: true
  },
  {
    name: 'Pro',
    price: '3,499',
    desc: 'Ultimate toolkit for serious merchant businesses.',
    features: ['Unlimited Product Listings', 'Direct UPI Payments Integration', 'Advanced Order Management', 'Priority Support'],
    cta: 'Get Pro Access',
    popular: false
  }
];

const faqs = [
  { q: 'How quickly can I go live?', a: 'Under 60 seconds. Simply sign up, add your first product with details, customize colors, and copy your link.' },
  { q: 'Is it mobile friendly?', a: 'Yes. The entire shopping experience is built mobile-first, ensuring high conversion rates for buyers shopping directly on Instagram and WhatsApp.' },
  { q: 'How do I handle payments?', a: 'Directly via WhatsApp messaging or through UPI deep-linking on our Pro plan. Payments are credited directly to your bank account.' },
  { q: 'Can I connect this to my Instagram bio?', a: 'Absolutely. Copy your custom store link and paste it into the Website field of your Instagram profile to make your bio shoppable.' },
  { q: 'Are there any hidden transaction fees?', a: 'No. Instant Store only charges a fixed flat subscription plan. We take 0% commission on your storefront sales.' },
];

export default function LandingPage() {
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'Instant Store',
    'operatingSystem': 'All',
    'applicationCategory': 'BusinessApplication',
    'offers': {
      '@type': 'AggregateOffer',
      'priceCurrency': 'INR',
      'lowPrice': '499',
      'highPrice': '3499',
      'offerCount': '3'
    },
    'aggregateRating': {
      '@type': 'AggregateRating',
      'ratingValue': '4.8',
      'reviewCount': '120'
    }
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    'name': 'Instant Store',
    'url': 'https://instant-store.in',
    'logo': 'https://instant-store.in/instantstore%20logo.png',
    'sameAs': [
      'https://www.instagram.com/rozedar_dada/'
    ]
  };

  return (
    <div className="min-h-screen selection:bg-[#dc143c]/30 selection:text-white overflow-x-hidden bg-[#0d0404]">
      {/* Dynamic JSON-LD SEO Schemas */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      {/* Background Effect */}
      <div className="bg-mesh opacity-70" />

      {/* ── Navbar ── */}
      <Navbar />

      {/* ── Hero Section ── */}
      <section className="relative pt-32 md:pt-40 pb-16 md:pb-24 px-4 md:px-6">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-[#dc143c]/20 text-[10px] md:text-xs font-medium text-[#dc143c] mb-8 animate-fade-in bg-crimson-950/10">
            <Sparkles size={12} />
            <span>Empowering 2,000+ social sellers worldwide</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-white mb-6 md:mb-8 tracking-tighter leading-[1] md:leading-[0.9] animate-in slide-in-from-bottom-8 duration-700">
            Build Your <span className="text-accent-gradient">Online Store</span> <br className="hidden md:block" />
            in Seconds
          </h1>

          <p className="text-base md:text-xl text-[#a8908a] max-w-2xl mx-auto mb-10 md:mb-12 leading-relaxed font-medium animate-in slide-in-from-bottom-10 duration-700 delay-100 px-4">
            Turn your Instagram DMs and WhatsApp chats into a 24/7 automated storefront. 
            Instantly share a professional catalog link in your bio, accept direct UPI payments, and manage orders from a single dashboard.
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
                   { icon: ShoppingBag, title: 'Overview', desc: 'Real-time sales & visitors tracking.' },
                   { icon: ShoppingBag, title: 'Inventory Management', desc: 'Quick product addition & stock editing.' },
                   { icon: Palette, title: 'Design Studio', desc: 'Tailor colors, fonts, banner layouts.' },
                   { icon: CreditCard, title: 'Billing Center', desc: 'Secure plan upgrades & recurring settings.' }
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

              {/* Mockup (Optimized & Preloaded client component) */}
              <DashboardPreview />
           </div>
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section id="features" className="py-20 md:py-32 px-4 md:px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center md:text-left mb-12 md:mb-20 max-w-3xl">
            <h2 className="text-3xl sm:text-5xl font-black text-white mb-4 md:mb-6 tracking-tight">
              Sell on <span className="text-accent-gradient">Instagram & WhatsApp</span>
            </h2>
            <p className="text-sm md:text-lg text-[#a8908a] font-medium">
              Instantly build a shoppable catalog for your followers. No app store downloads, no complex setups, and direct customer interactions.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8">
            {features.map((f, i) => (
              <div key={i} className="glass-card p-5 md:p-10 group hover:border-[#dc143c]/50 text-center md:text-left">
                <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-white/5 flex items-center justify-center mx-auto md:mx-0 mb-4 md:mb-8 border border-white/10 group-hover:bg-[#dc143c]/10 group-hover:border-[#dc143c]/30 transition-all duration-300">
                  <f.icon size={20} className="text-[#dc143c]" />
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
            <h2 className="text-3xl md:text-6xl font-black text-white mb-4 tracking-tight">Simple, Transparent Pricing</h2>
            <p className="text-sm md:text-lg text-[#a8908a] font-medium">Choose a flat plan that fits your volume. Keep 100% of your earnings.</p>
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
          <h2 className="text-3xl font-black text-white mb-8 md:mb-12 text-center tracking-tight">Frequently Asked Questions</h2>
          <FaqSection faqs={faqs} />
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
              <h4 className="text-white font-bold mb-2">Product Features</h4>
              <a href="#features" className="text-xs md:text-base text-[#a8908a] hover:text-white transition-colors">WhatsApp Catalog</a>
              <a href="#features" className="text-xs md:text-base text-[#a8908a] hover:text-white transition-colors">Direct UPI Billing</a>
              <a href="#dashboard" className="text-xs md:text-base text-[#a8908a] hover:text-white transition-colors">Merchant Dashboard</a>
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
