import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  MessageSquare, CreditCard, Palette, ShoppingBag, ArrowRight,
  Check, Globe, TrendingUp, Sparkles, Layout, ShieldCheck, HelpCircle
} from 'lucide-react';
import { Navbar, DashboardPreview, FaqSection, InteractiveStorePreview } from './components/landing-components';
import { getPartnerLogos } from '@/lib/admin-operations';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Instant Store — Easiest Instagram & WhatsApp Store Builder",
  description: "Create your shoppable Instagram bio link and WhatsApp catalog in 60 seconds. Direct UPI payments, order notifications, and zero coding required.",
  keywords: "instagram store builder, whatsapp catalog creator, link in bio store, sell on instagram india, direct upi storefront",
};

const features = [
  { icon: Globe, title: 'Bio Link Storefront', desc: 'A professional, conversion-optimized catalog link for your Instagram and social media bios.' },
  { icon: ShoppingBag, title: 'Digital Catalog', desc: 'Display your products in a premium, editorial-grade catalog that looks beautiful on any device.' },
  { icon: MessageSquare, title: 'WhatsApp Ordering', desc: 'Orders are sent directly to your WhatsApp with full customer and product details in one click.' },
  { icon: CreditCard, title: 'Direct UPI Payments', desc: 'Accept customer payments instantly to your own UPI ID with 0% transaction fees.' },
  { icon: Palette, title: 'Brand Customization', desc: 'Personalize your shop by uploading your logo, banner, and setting custom colors.' },
  { icon: TrendingUp, title: 'Analytics Dashboard', desc: 'Track store visits, product clicks, and sales trends to measure your business growth.' },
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

export default async function LandingPage() {
  const logos = await getPartnerLogos();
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
    <div className="min-h-screen bg-slate-50/50 text-slate-800 antialiased selection:bg-indigo-100 selection:text-indigo-900 scroll-smooth">
      {/* Dynamic JSON-LD SEO Schemas */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      {/* Navigation Header */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-36 pb-20 md:pt-48 md:pb-32 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            
            {/* Minimalist Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-100 bg-slate-50 text-[10px] sm:text-xs font-semibold text-slate-600 mb-4">
              <Sparkles size={12} className="text-indigo-600" />
              <span>Powering 2,000+ local independent merchants</span>
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.05] max-w-3xl mx-auto uppercase">
              Build your <br />
              <span className="text-indigo-600">online store</span> <br />
              in 1 minute.
            </h1>

            <p className="text-sm sm:text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-semibold">
              Turn your Instagram DMs and WhatsApp chats into a 24/7 automated storefront. 
              Instantly share a shoppable bio link, accept direct UPI payments, and manage orders without coding.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-6">
              <Link href="/signup" className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-indigo-600 text-white font-bold text-base shadow-md shadow-indigo-600/10 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-600/20 hover:-translate-y-0.5 transition-all w-full sm:w-auto gap-2">
                Create Your Store <ArrowRight size={16} />
              </Link>
              <Link href="#demo-preview" className="inline-flex items-center justify-center px-8 py-4 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-base hover:bg-slate-50 hover:border-slate-300 transition-all w-full sm:w-auto">
                View Demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-10 border-y border-slate-100 bg-slate-50 overflow-hidden">
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-33.33%); }
          }
          .marquee-container {
            display: flex;
            width: max-content;
            animation: marquee 25s linear infinite;
            gap: 4rem;
          }
          .marquee-container:hover {
            animation-play-state: paused;
          }
        `}</style>
        <div className="w-full text-center space-y-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Trusted by top local stores</p>
          
          <div className="relative w-full overflow-hidden flex select-none">
            {logos.length === 0 ? (
              <div className="marquee-container py-2">
                {[
                  'Mahi Collection', 'GlowWear', 'Assam Crafts',
                  'Mahi Collection', 'GlowWear', 'Assam Crafts',
                  'Mahi Collection', 'GlowWear', 'Assam Crafts',
                  'Mahi Collection', 'GlowWear', 'Assam Crafts',
                  'Mahi Collection', 'GlowWear', 'Assam Crafts'
                ].map((logo, i) => (
                  <span key={i} className="text-xs font-black text-slate-400 font-mono tracking-widest uppercase shrink-0 px-4">
                    {logo}
                  </span>
                ))}
              </div>
            ) : (
              <div className="marquee-container py-2">
                {(logos.length > 0 ? Array.from({ length: Math.ceil(15 / logos.length) }).flatMap(() => logos) : []).map((logo, i) => (
                  <div key={i} className="h-6 sm:h-8 flex items-center justify-center opacity-65 hover:opacity-100 transition-opacity duration-300 shrink-0 px-4">
                    <img src={logo.logoUrl} alt={logo.name} className="h-full object-contain max-w-[110px]" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">Simplicity First</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight uppercase">How it works</h2>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">Start accepting orders from social media in three simple steps.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Claim Your Link', desc: 'Sign up and reserve your custom storefront URL (e.g., yourname.instant-store.in) instantly.' },
              { step: '02', title: 'List Your Products', desc: 'Add product names, sizes, custom colors, pricing, and photos via your simplified dashboard.' },
              { step: '03', title: 'Share & Accept Orders', desc: 'Paste the link in your Instagram bio. Buyers browse, pay directly via UPI, and orders ping you on WhatsApp.' }
            ].map((s, i) => (
              <div key={i} className="bg-slate-50 border border-slate-100 p-8 rounded-2xl relative space-y-4">
                <span className="text-4xl font-black text-slate-200 block">{s.step}</span>
                <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">{s.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Storefront Preview */}
      <section id="demo-preview" className="py-24 bg-slate-50/50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">Interactive Demo</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Try the customer experience</h2>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">Click a product in the mock phone catalog below to test the direct UPI checkout flow.</p>
          </div>

          <div className="max-w-4xl mx-auto">
            <InteractiveStorePreview />
          </div>
        </div>
      </section>

      {/* Merchant Dashboard Preview Section */}
      <section id="dashboard" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">Complete Control</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Manage Business Effortlessly</h2>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">Track visitor analytics, inventory levels, colors, and payouts from a unified panel.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Features list */}
            <div className="lg:col-span-4 space-y-4">
              {[
                { title: 'Sales Analytics', desc: 'Monitor store hits, total orders, and daily revenue in real time.' },
                { title: 'Inventory Management', desc: 'Add product sizes, custom stock limits, and product colors.' },
                { title: 'Direct Color Config', desc: 'Choose a primary brand accent color that matches your aesthetic.' },
                { title: 'Instant UPI Setup', desc: 'Input your personal UPI ID to collect customer payments directly.' }
              ].map((item, i) => (
                <div key={i} className="bg-slate-50 border border-slate-100 p-5 rounded-xl space-y-1 hover:border-indigo-100 transition-colors">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-tight">{item.title}</h4>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Dashboard Mockup Component */}
            <DashboardPreview />
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section id="features" className="py-24 bg-slate-50/50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">Product Highlights</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Tailored for social commerce</h2>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">Everything you need to stop losing sales in the comments or DMs.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div key={i} className="bg-white border border-slate-200/60 p-8 rounded-2xl shadow-sm space-y-4 hover:shadow-md transition-all duration-300">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <f.icon size={18} />
                </div>
                <h3 className="text-base font-bold text-slate-800 uppercase tracking-tight">{f.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="py-24 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">Merchant Stories</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Trusted by independent shops</h2>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">See how creators grow their business with Instant Store.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {[
              { quote: "Instant Store resolved all our checkout friction. Instead of manually exchanging UPI details in Instagram DMs, customers just click the link in our bio and complete the payment in seconds.", author: "Riya Sen", store: "Mahi Collection", metric: "2x Conversion Rate" },
              { quote: "Having a clean mobile-first catalog that connects directly to my WhatsApp is a game changer. I get instant notifications with delivery address details included.", author: "Pranab Gogoi", store: "Assam Crafts", metric: "Saved 10h/week" }
            ].map((t, i) => (
              <div key={i} className="bg-slate-50 border border-slate-100 p-8 rounded-2xl space-y-4 flex flex-col justify-between">
                <p className="text-xs text-slate-600 italic leading-relaxed font-medium">"{t.quote}"</p>
                <div className="pt-4 border-t border-slate-200/40 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800">{t.author}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{t.store}</p>
                  </div>
                  <span className="px-2 py-1 rounded bg-indigo-50 border border-indigo-100 text-indigo-600 text-[9px] font-bold uppercase">{t.metric}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table Section */}
      <section className="py-24 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">Why Choose Us</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight uppercase">How We Compare</h2>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">See how Instant Store stacks up against other e-commerce platforms.</p>
          </div>

          <div className="w-full overflow-x-auto pb-4 no-scrollbar">
            <div className="min-w-[768px] max-w-4xl mx-auto border border-slate-200/80 rounded-3xl overflow-hidden shadow-sm bg-white">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white text-[10px] sm:text-xs font-black uppercase tracking-wider">
                    <th className="p-4 sm:p-5 font-bold">Features</th>
                    <th className="p-4 sm:p-5 text-center bg-indigo-600 text-white font-black border-x border-slate-800">Instant Store</th>
                    <th className="p-4 sm:p-5 text-center font-bold">Dukaan</th>
                    <th className="p-4 sm:p-5 text-center font-bold">WooCommerce</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px] sm:text-xs font-bold text-slate-650">
                  {/* Setup Time */}
                  <tr className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 sm:p-5 text-slate-850 font-extrabold">Setup Time</td>
                    <td className="p-4 sm:p-5 text-center font-black text-indigo-700 bg-indigo-55/40 border-x border-slate-150">1 Minute</td>
                    <td className="p-4 sm:p-5 text-center">10 mins</td>
                    <td className="p-4 sm:p-5 text-center">1-2 Days</td>
                  </tr>
                  {/* Monthly Cost */}
                  <tr className="hover:bg-slate-50/30 transition-colors bg-emerald-500/5">
                    <td className="p-4 sm:p-5 text-slate-850 font-extrabold">Monthly Cost</td>
                    <td className="p-4 sm:p-5 text-center font-black text-emerald-700 bg-emerald-500/10 border-x border-slate-150">₹499</td>
                    <td className="p-4 sm:p-5 text-center text-slate-700">₹999+</td>
                    <td className="p-4 sm:p-5 text-center text-slate-700">₹1,200+</td>
                  </tr>
                  {/* Transaction Fees */}
                  <tr className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 sm:p-5 text-slate-850 font-extrabold">Transaction Fees</td>
                    <td className="p-4 sm:p-5 text-center font-black text-indigo-700 bg-indigo-55/40 border-x border-slate-150">0%</td>
                    <td className="p-4 sm:p-5 text-center">2–3%</td>
                    <td className="p-4 sm:p-5 text-center">1–2%</td>
                  </tr>
                  {/* No-Code Platform */}
                  <tr className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 sm:p-5 text-slate-850 font-extrabold">No-Code Platform</td>
                    <td className="p-4 sm:p-5 text-center font-black text-emerald-650 bg-indigo-55/40 border-x border-slate-150">Yes</td>
                    <td className="p-4 sm:p-5 text-center">Yes</td>
                    <td className="p-4 sm:p-5 text-center text-red-500">No</td>
                  </tr>
                  {/* Plugins Required */}
                  <tr className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 sm:p-5 text-slate-850 font-extrabold">Plugins Required</td>
                    <td className="p-4 sm:p-5 text-center font-black text-indigo-700 bg-indigo-55/40 border-x border-slate-150">No</td>
                    <td className="p-4 sm:p-5 text-center">No</td>
                    <td className="p-4 sm:p-5 text-center text-red-500">Yes</td>
                  </tr>
                  {/* Add-On */}
                  <tr className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 sm:p-5 text-slate-850 font-extrabold">Add-On</td>
                    <td className="p-4 sm:p-5 text-center font-black text-indigo-700 bg-indigo-55/40 border-x border-slate-150">Free</td>
                    <td className="p-4 sm:p-5 text-center">₹5,759/year</td>
                    <td className="p-4 sm:p-5 text-center">₹9,960/year</td>
                  </tr>
                  {/* Support */}
                  <tr className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 sm:p-5 text-slate-850 font-extrabold">Support</td>
                    <td className="p-4 sm:p-5 text-center font-black text-indigo-700 bg-indigo-55/40 border-x border-slate-150">100% Human Support</td>
                    <td className="p-4 sm:p-5 text-center">Email Only</td>
                    <td className="p-4 sm:p-5 text-center">Limited</td>
                  </tr>
                  {/* Templates */}
                  <tr className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 sm:p-5 text-slate-850 font-extrabold">Templates</td>
                    <td className="p-4 sm:p-5 text-center font-black text-indigo-700 bg-indigo-55/40 border-x border-slate-150">10+ Premium</td>
                    <td className="p-4 sm:p-5 text-center">5+</td>
                    <td className="p-4 sm:p-5 text-center">Free & Paid</td>
                  </tr>
                  {/* Automation */}
                  <tr className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 sm:p-5 text-slate-850 font-extrabold">Automation</td>
                    <td className="p-4 sm:p-5 text-center font-black text-indigo-700 bg-indigo-55/40 border-x border-slate-150">Built-in</td>
                    <td className="p-4 sm:p-5 text-center">Limited</td>
                    <td className="p-4 sm:p-5 text-center">Add-on</td>
                  </tr>
                  {/* Overall Rating */}
                  <tr className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 sm:p-5 text-slate-850 font-extrabold">Overall Rating</td>
                    <td className="p-4 sm:p-5 text-center font-black text-indigo-700 bg-indigo-55/40 border-x border-slate-150 text-amber-500">★ 4.9</td>
                    <td className="p-4 sm:p-5 text-center text-amber-500">★ 4.2</td>
                    <td className="p-4 sm:p-5 text-center text-amber-500">★ 4.0</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-slate-50/50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">Fair Pricing</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Simple subscription plans</h2>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">No commission fees. Keep 100% of your earnings.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricingPlans.map((p, i) => (
              <div key={i} className={`bg-white border rounded-2xl p-8 flex flex-col justify-between shadow-sm relative transition-all duration-300 hover:shadow-md ${p.popular ? 'border-indigo-600 shadow-indigo-600/5 ring-1 ring-indigo-600/20' : 'border-slate-200/60'}`}>
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[8px] font-extrabold px-3 py-1 rounded-full uppercase tracking-widest">Best Value</span>
                )}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">{p.name}</h3>
                    <p className="text-[10px] text-slate-400 font-semibold mt-1">{p.desc}</p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-900">₹{p.price}</span>
                    <span className="text-xs text-slate-400 font-semibold">/mo</span>
                  </div>
                  <div className="h-px bg-slate-100" />
                  <ul className="space-y-3">
                    {p.features.map((f, fi) => (
                      <li key={fi} className="flex items-center gap-2.5 text-xs text-slate-600 font-semibold">
                        <Check size={12} className="text-indigo-600 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-8">
                  <Link href="/signup" className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center transition-colors ${p.popular ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'}`}>
                    {p.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">Got Questions?</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Frequently Asked Questions</h2>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">Find answers to common questions about setting up your shop.</p>
          </div>

          <FaqSection faqs={faqs} />
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="py-24 bg-slate-50 border-t border-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 bg-white border border-slate-200/60 p-12 sm:p-20 rounded-3xl shadow-sm">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight uppercase">Ready to launch your brand?</h2>
          <p className="text-xs sm:text-base text-slate-500 max-w-xl mx-auto leading-relaxed font-semibold">
            Join thousands of creators and local merchants building beautiful online catalogs. Launch your store link in bio today.
          </p>
          <Link href="/signup" className="inline-flex items-center justify-center px-10 py-4 rounded-xl bg-indigo-600 text-white font-bold text-base shadow-md shadow-indigo-600/10 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-600/20 hover:-translate-y-0.5 transition-all gap-2 w-full sm:w-auto">
            Get Your Store Link <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="py-16 border-t border-slate-200/60 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-16 text-center md:text-left">
            <div className="col-span-1 md:col-span-2 space-y-4">
              <Link href="/" className="flex items-center justify-center md:justify-start gap-2.5">
                <Image 
                  src="/logo.png" 
                  alt="Instant Store Logo" 
                  width={24} 
                  height={24} 
                  className="rounded shadow-sm"
                />
                <span className="text-lg font-bold tracking-tight text-slate-900">Instant Store</span>
              </Link>
              <p className="text-xs text-slate-400 max-w-sm mx-auto md:mx-0 font-bold leading-relaxed">
                The easiest way to sell on social media. <br />
                Handcrafted with pride in Assam, India.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">Product Features</h4>
              <a href="#features" className="text-xs text-slate-400 hover:text-slate-800 transition-colors font-bold">WhatsApp Sync</a>
              <a href="#features" className="text-xs text-slate-400 hover:text-slate-800 transition-colors font-bold">Direct UPI Billing</a>
              <a href="#dashboard" className="text-xs text-slate-400 hover:text-slate-800 transition-colors font-bold">Merchant Dashboard</a>
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">Connect</h4>
              <a href="https://www.instagram.com/rozedar_dada/" target="_blank" className="text-xs text-slate-400 hover:text-slate-800 transition-colors font-bold">Instagram</a>
              <a href="https://wa.me/917002386345" target="_blank" className="text-xs text-slate-400 hover:text-slate-800 transition-colors font-bold">WhatsApp Support</a>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-center text-slate-700 font-extrabold text-xs">AS</div>
              <div>
                <p className="text-[9px] text-slate-400 uppercase tracking-widest font-black mb-0.5">Student Founder</p>
                <p className="text-slate-700 font-extrabold text-sm">Ashique Salam</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="px-2.5 py-1 rounded bg-slate-50 border border-slate-200/60 text-[9px] font-bold text-slate-500">🎓 Student Creator</span>
              <span className="px-2.5 py-1 rounded bg-amber-50 border border-amber-200/60 text-[9px] font-bold text-amber-700">⚡ CodeRoadMap Elite</span>
              <span className="px-2.5 py-1 rounded bg-indigo-50/50 border border-indigo-100/50 text-[9px] font-bold text-indigo-700">📍 Assam, India</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
