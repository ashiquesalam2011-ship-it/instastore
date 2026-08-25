import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { 
  MessageSquare, 
  CreditCard, 
  ArrowRight, 
  Check, 
  Globe, 
  TrendingUp, 
  Layout, 
  ShieldCheck, 
  HelpCircle,
  X
} from 'lucide-react';
import {
  Navbar,
  DashboardPreview,
  FaqSection,
  InteractiveStorePreview,
  PartnerMarquee,
  LiveTicker,
  DomainClaimBar,
  BentoFeatureGrid,
  PhoneMockup
} from './components/landing-components';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Instant Store — Turn Social Traffic Into Instant UPI Sales',
  description: 'Zero-commission storefronts for Instagram & WhatsApp sellers. Create your shoppable bio link in 60 seconds.',
  keywords: 'instagram store builder, whatsapp catalog, bio link store, sell online india, upi storefront',
};

const pricingPlans = [
  {
    name: "Basic",
    price: "₹499",
    period: "/month",
    description: "Perfect for starting your social commerce journey.",
    features: [
      "Up to 50 products",
      "UPI payment link integration",
      "Basic WhatsApp order formatting",
      "Standard theme customization",
      "Email support"
    ],
    popular: false,
    ctaText: "Start Free Trial",
    ctaLink: "/auth"
  },
  {
    name: "Growth",
    price: "₹1,499",
    period: "/month",
    description: "For growing brands with steady daily orders.",
    features: [
      "Unlimited products",
      "Direct WhatsApp checkout",
      "Abandoned cart recovery",
      "Advanced analytics dashboard",
      "Custom domain support",
      "Priority WhatsApp support"
    ],
    popular: true,
    ctaText: "Get Started Now",
    ctaLink: "/auth"
  },
  {
    name: "Pro",
    price: "₹3,499",
    period: "/month",
    description: "Advanced tools for high-volume merchants.",
    features: [
      "Everything in Growth",
      "Multiple staff accounts",
      "API access & webhooks",
      "Inventory management sync",
      "White-label checkout",
      "Dedicated account manager"
    ],
    popular: false,
    ctaText: "Contact Sales",
    ctaLink: "mailto:sales@instastore.in"
  }
];

const faqs = [
  {
    question: "Do I need technical skills to use Instant Store?",
    answer: "Not at all. If you can use Instagram or WhatsApp, you can use Instant Store. Simply add your products, set your prices, and share your unique store link."
  },
  {
    question: "How do I get paid?",
    answer: "Payments are settled directly to your bank account via UPI. We do not hold your funds or charge any commission on your sales."
  },
  {
    question: "Can I use my own custom domain?",
    answer: "Yes, custom domain support is available on our Growth and Pro plans. You can easily connect your existing domain (like yourbrand.com)."
  },
  {
    question: "What happens when I hit my product limit?",
    answer: "If you're on the Basic plan, you'll be notified when you approach the 50 product limit. You can easily upgrade to the Growth plan which offers unlimited products."
  },
  {
    question: "Is there a free trial?",
    answer: "Yes, all plans come with a 14-day free trial so you can test the platform and see the results for yourself before committing."
  }
];

const testimonials = [
  {
    quote: "Moving our Instagram catalog to Instant Store changed everything. Customers buy instantly without DMing back and forth for prices.",
    author: "Riya Sen",
    store: "Mahi Collection",
    metric: "2x Conversion Rate"
  },
  {
    quote: "The direct WhatsApp checkout feature is incredible. We save hours every day not having to manually format order details and share UPI QR codes.",
    author: "Pranab Gogoi",
    store: "Assam Crafts",
    metric: "Saved 10h/week"
  }
];

export default async function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": "Instant Store",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web",
        "offers": {
          "@type": "Offer",
          "price": "499",
          "priceCurrency": "INR"
        }
      },
      {
        "@type": "Organization",
        "name": "Instant Store",
        "url": "https://instastore.in",
        "logo": "https://instastore.in/logo.png"
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--fg-primary)] antialiased">
        <Navbar />

        {/* Hero Section */}
        <section className="pt-32 pb-20 md:pt-44 md:pb-28 bg-[var(--bg-primary)] overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16 items-center">
            {/* Left column */}
            <div className="lg:col-span-3 flex flex-col items-start z-10">
              <LiveTicker />
              <h1 className="mt-6 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter leading-[0.95] text-balance font-['Syne']">
                Turn Social Traffic<br />
                Into Instant<br />
                <span className="text-[var(--accent-emerald)]">UPI Sales.</span>
              </h1>
              <p className="text-base sm:text-lg text-[var(--fg-secondary)] max-w-lg mt-6">
                Zero commission storefronts for Instagram & WhatsApp sellers. No coding required.
              </p>
              
              <div className="mt-8 w-full max-w-md">
                <DomainClaimBar />
              </div>

              <div className="mt-8 flex items-center gap-3">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-[var(--bg-primary)] bg-[var(--bg-surface)] overflow-hidden">
                      <Image 
                        src={`/avatars/avatar-${i}.jpg`} 
                        alt="User" 
                        width={32} 
                        height={32}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-sm font-medium text-[var(--fg-secondary)]">
                  Join 2,400+ merchants already selling
                </p>
              </div>
            </div>

            {/* Right column */}
            <div className="lg:col-span-2 relative hidden md:block">
              <div className="absolute -inset-4 bg-gradient-to-br from-[var(--accent-emerald)]/10 to-[var(--accent-indigo)]/5 rounded-full blur-3xl opacity-50 -z-10" />
              <div className="lg:rotate-[2deg] transition-transform duration-500 hover:rotate-0 hover:scale-[1.02]">
                <PhoneMockup src="/customerstore/glowwear" />
              </div>
            </div>
          </div>
        </section>

        {/* Partner Marquee */}
        <section className="py-8 border-y border-[var(--border-color)] bg-[var(--bg-primary)] overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4 text-center">
            <p className="text-[10px] uppercase tracking-widest text-[var(--fg-muted)] font-bold">Trusted by top local stores</p>
          </div>
          <PartnerMarquee />
        </section>

        {/* Bento Feature Grid */}
        <section id="features" className="py-20 md:py-28 bg-[var(--bg-primary)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight font-['Syne'] mb-6">
                Built for Social Commerce
              </h2>
              <p className="text-lg text-[var(--fg-secondary)]">
                Everything you need to convert followers into buyers, packed into one powerful platform.
              </p>
            </div>
            <BentoFeatureGrid />
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 md:py-28 bg-white border-y border-[var(--border-color)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight font-['Syne'] mb-6">
                From Bio to Bank in 3 Steps
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: "01",
                  title: "Add Products",
                  desc: "Upload photos, set prices, and add descriptions in seconds from your mobile phone."
                },
                {
                  step: "02",
                  title: "Share Link",
                  desc: "Put your unique store link in your Instagram bio or share directly via WhatsApp."
                },
                {
                  step: "03",
                  title: "Get Paid via UPI",
                  desc: "Customers buy instantly. Payments hit your bank account immediately with zero commission."
                }
              ].map((item, i) => (
                <div key={i} className="rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] p-8 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group">
                  <div className="absolute top-4 right-4 text-5xl font-mono-ui font-black text-[var(--border-color)] group-hover:text-[var(--accent-emerald)]/10 transition-colors">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold mb-3 relative z-10">{item.title}</h3>
                  <p className="text-sm text-[var(--fg-secondary)] relative z-10 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Live Demo Section */}
        <section id="demo-preview" className="py-20 md:py-28 bg-[var(--bg-primary)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight font-['Syne'] mb-6">
                See It In Action
              </h2>
              <p className="text-lg text-[var(--fg-secondary)]">
                Experience the seamless shopping journey for your customers and the powerful dashboard for you.
              </p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              <div className="flex flex-col items-center">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-[var(--accent-emerald)]" />
                  Your Customer's View
                </h3>
                <InteractiveStorePreview />
              </div>
              <div className="flex flex-col items-center mt-12 lg:mt-0">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Layout className="w-5 h-5 text-[var(--accent-indigo)]" />
                  Your Dashboard View
                </h3>
                <DashboardPreview />
              </div>
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="py-20 md:py-28 bg-white border-y border-[var(--border-color)]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight font-['Syne'] mb-6">
                Why Instant Store?
              </h2>
              <p className="text-lg text-[var(--fg-secondary)]">
                See how we stack up against traditional e-commerce platforms.
              </p>
            </div>

            <div className="rounded-lg border border-[var(--card-border)] overflow-hidden shadow-sm">
              <div className="grid grid-cols-3 bg-[var(--accent-indigo)] text-white font-medium">
                <div className="p-4 md:p-6 border-r border-white/10">Feature</div>
                <div className="p-4 md:p-6 text-center border-r border-white/10">Traditional Platforms</div>
                <div className="p-4 md:p-6 text-center bg-[var(--accent-indigo)]/80 backdrop-brightness-125 font-bold flex flex-col items-center justify-center">
                  Instant Store
                </div>
              </div>
              
              {[
                { feature: "Setup Time", old: "Days or Weeks", new: "< 2 Minutes" },
                { feature: "Monthly Fees", old: "₹2,000+", new: "Starts ₹499" },
                { feature: "Transaction Fee", old: "2% - 5%", new: "0%" },
                { feature: "Mobile Management", old: "Clunky", new: "Native Feel" },
                { feature: "Payout Speed", old: "2-3 Days", new: "Instant (UPI)" },
              ].map((row, i) => (
                <div key={i} className={`grid grid-cols-3 border-b border-[var(--border-color)] last:border-0 ${i % 2 === 0 ? 'bg-[var(--bg-primary)]' : 'bg-white'}`}>
                  <div className="p-4 md:p-6 border-r border-[var(--border-color)] font-medium text-[var(--fg-primary)] flex items-center">
                    {row.feature}
                  </div>
                  <div className="p-4 md:p-6 text-center border-r border-[var(--border-color)] text-[var(--fg-secondary)] flex items-center justify-center font-mono-ui text-sm">
                    {row.old}
                  </div>
                  <div className="p-4 md:p-6 text-center bg-[var(--accent-indigo)]/5 text-[var(--accent-indigo)] font-bold flex items-center justify-center font-mono-ui text-sm">
                    {row.new}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20 md:py-28 bg-[var(--bg-surface)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight font-['Syne'] mb-6">
                Simple, Transparent Pricing
              </h2>
              <p className="text-lg text-[var(--fg-secondary)]">
                Start for free, upgrade when you need more power. Zero hidden fees.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {pricingPlans.map((plan, i) => (
                <div 
                  key={i} 
                  className={`pricing-card flex flex-col rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow relative overflow-hidden ${
                    plan.popular ? 'border-2 border-[var(--accent-indigo)] shadow-md popular z-10 scale-105' : 'border border-[var(--card-border)]'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute top-0 inset-x-0 bg-[var(--accent-indigo)] text-white text-xs font-bold uppercase tracking-wider py-1.5 text-center">
                      Best Value
                    </div>
                  )}
                  
                  <div className={`p-8 ${plan.popular ? 'pt-10' : ''}`}>
                    <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                    <div className="flex items-baseline gap-1 mb-4">
                      <span className="text-3xl font-extrabold font-mono-ui tracking-tight">{plan.price}</span>
                      <span className="text-[var(--fg-secondary)] text-sm">{plan.period}</span>
                    </div>
                    <p className="text-sm text-[var(--fg-secondary)] mb-6 h-10">
                      {plan.description}
                    </p>
                    
                    <Link 
                      href={plan.ctaLink}
                      className={`w-full flex items-center justify-center py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
                        plan.popular 
                          ? 'bg-[var(--accent-indigo)] text-white hover:bg-[var(--accent-indigo)]/90 shadow-sm active:scale-95' 
                          : 'bg-white text-[var(--accent-indigo)] border border-[var(--accent-indigo)] hover:bg-[var(--accent-indigo)]/5 active:scale-95'
                      }`}
                    >
                      {plan.ctaText}
                    </Link>
                  </div>
                  
                  <div className="p-8 bg-[var(--bg-primary)] border-t border-[var(--border-color)] flex-grow">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)] mb-4">Includes:</p>
                    <ul className="space-y-3">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm">
                          <Check className="w-4 h-4 text-[var(--accent-emerald)] shrink-0 mt-0.5" />
                          <span className="text-[var(--fg-primary)]">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 md:py-28 bg-white border-y border-[var(--border-color)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {testimonials.map((t, i) => (
                <div key={i} className="rounded-lg border border-[var(--card-border)] bg-[var(--bg-primary)] p-8 sm:p-10 shadow-sm relative">
                  <div className="absolute top-8 right-8 text-[var(--border-color)] opacity-50">
                    <svg width="45" height="36" viewBox="0 0 45 36" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                      <path d="M13.5 0C6.04416 0 0 6.04416 0 13.5V36H18V13.5H9C9 8.52943 13.0294 4.5 18 4.5V0H13.5ZM40.5 0C33.0442 0 27 6.04416 27 13.5V36H45V13.5H36C36 8.52943 40.0294 4.5 45 4.5V0H40.5Z" />
                    </svg>
                  </div>
                  
                  <p className="text-lg md:text-xl font-medium italic text-[var(--fg-secondary)] relative z-10 mb-8 leading-relaxed">
                    "{t.quote}"
                  </p>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <div>
                      <p className="font-bold text-[var(--fg-primary)]">{t.author}</p>
                      <p className="text-sm text-[var(--fg-muted)]">{t.store}</p>
                    </div>
                    <div className="px-3 py-1 bg-[var(--accent-emerald)]/10 text-[var(--accent-emerald)] text-xs font-bold rounded-lg border border-[var(--accent-emerald)]/20">
                      {t.metric}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-20 md:py-28 bg-[var(--bg-primary)]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight font-['Syne'] mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-lg text-[var(--fg-secondary)]">
                Everything you need to know about Instant Store.
              </p>
            </div>
            
            <FaqSection faqs={faqs} />
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20 md:py-28 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-lg border border-[var(--card-border)] bg-[var(--bg-surface)] p-12 sm:p-16 text-center shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-[var(--accent-emerald)]/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-[var(--accent-indigo)]/10 rounded-full blur-3xl" />
              
              <div className="relative z-10 max-w-2xl mx-auto">
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight font-['Syne'] mb-6">
                  Ready to launch your brand?
                </h2>
                <p className="text-lg text-[var(--fg-secondary)] mb-10">
                  Join thousands of merchants already selling on Instant Store. Setup takes less than 60 seconds.
                </p>
                <Link 
                  href="/auth" 
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[var(--accent-indigo)] text-white rounded-lg font-bold text-lg hover:bg-[var(--accent-indigo)]/90 transition-all active:scale-95 shadow-sm"
                >
                  Get Your Store Link <ArrowRight className="w-5 h-5" />
                </Link>
                <p className="mt-4 text-sm text-[var(--fg-muted)]">
                  14-day free trial. No credit card required.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 border-t border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
              <div className="md:col-span-2">
                <Link href="/" className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-[var(--accent-indigo)] rounded-lg flex items-center justify-center shadow-sm">
                    <span className="text-white font-bold text-lg">I</span>
                  </div>
                  <span className="font-bold text-xl tracking-tight">Instant Store</span>
                </Link>
                <p className="text-[var(--fg-secondary)] max-w-sm">
                  The zero-commission storefront builder for modern social commerce brands. Handcrafted in Assam, India.
                </p>
              </div>
              
              <div>
                <h4 className="font-bold mb-4">Product</h4>
                <ul className="space-y-3">
                  <li><Link href="#features" className="text-[var(--fg-secondary)] hover:text-[var(--accent-indigo)] text-sm transition-colors">Features</Link></li>
                  <li><Link href="#pricing" className="text-[var(--fg-secondary)] hover:text-[var(--accent-indigo)] text-sm transition-colors">Pricing</Link></li>
                  <li><Link href="/auth" className="text-[var(--fg-secondary)] hover:text-[var(--accent-indigo)] text-sm transition-colors">Dashboard</Link></li>
                  <li><Link href="#demo-preview" className="text-[var(--fg-secondary)] hover:text-[var(--accent-indigo)] text-sm transition-colors">Live Demo</Link></li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-bold mb-4">Connect</h4>
                <ul className="space-y-3">
                  <li><a href="#" className="text-[var(--fg-secondary)] hover:text-[var(--accent-indigo)] text-sm transition-colors">Instagram</a></li>
                  <li><a href="#" className="text-[var(--fg-secondary)] hover:text-[var(--accent-indigo)] text-sm transition-colors">WhatsApp Support</a></li>
                  <li><a href="#" className="text-[var(--fg-secondary)] hover:text-[var(--accent-indigo)] text-sm transition-colors">Twitter / X</a></li>
                  <li><a href="#" className="text-[var(--fg-secondary)] hover:text-[var(--accent-indigo)] text-sm transition-colors">Contact Us</a></li>
                </ul>
              </div>
            </div>
            
            <div className="pt-8 border-t border-[var(--border-color)] flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-[var(--fg-muted)]">
                © {new Date().getFullYear()} Instant Store. All rights reserved.
              </p>
              <div className="flex items-center gap-2 text-sm text-[var(--fg-muted)]">
                Built by <span className="font-medium text-[var(--fg-primary)]">Ashique Salam</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
