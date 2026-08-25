'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, CreditCard, MessageSquare, Layout, TrendingUp, ExternalLink } from 'lucide-react';
import { getPartnerLogos, PartnerLogoData } from '@/lib/admin-operations';

// 1. Navbar
export function Navbar() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${scrolled ? 'shadow-sm' : ''}`} style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-2 group">
          <Image 
            src="/logo.png" 
            alt="Instant Store Logo" 
            width={24} 
            height={24} 
            className="rounded-lg shadow-sm group-hover:scale-95 transition-transform"
          />
          <span className="text-xl font-extrabold tracking-tight" style={{ fontFamily: 'var(--font-syne, inherit)', color: 'var(--fg-primary)' }}>Instant Store</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {['Features', 'Pricing', 'Demo', 'FAQ'].map((item) => (
            <Link 
              key={item} 
              href={`#${item.toLowerCase().replace(' ', '-')}`} 
              className="text-sm font-semibold transition-colors hover:opacity-80"
              style={{ color: 'var(--fg-secondary)' }}
            >
              {item}
            </Link>
          ))}
          <div className="w-px h-4" style={{ backgroundColor: 'var(--border-color)' }} />
          <Link href="/login" className="text-sm font-bold transition-colors hover:opacity-80" style={{ color: 'var(--fg-primary)' }}>Login</Link>
          <Link href="/signup" className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-white text-sm font-bold shadow-sm transition-all hover:scale-95" style={{ backgroundColor: '#1E1B4B' }}>
            Start Free Store
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center" onClick={() => setMobileMenu(true)} style={{ color: 'var(--fg-primary)' }}>
          <Menu size={24} />
        </button>
      </div>

      {/* Mobile menu drawer */}
      <AnimatePresence>
        {mobileMenu && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 z-[90] md:hidden"
              onClick={() => setMobileMenu(false)}
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-4/5 max-w-sm z-[100] md:hidden shadow-xl p-6 flex flex-col border-l"
              style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}
            >
              <div className="flex justify-end mb-8">
                <button className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center" onClick={() => setMobileMenu(false)} style={{ color: 'var(--fg-primary)' }}>
                  <X size={24} />
                </button>
              </div>
              <div className="flex flex-col gap-6">
                {['Features', 'Pricing', 'Demo', 'FAQ'].map((item) => (
                  <Link 
                    key={item} 
                    href={`#${item.toLowerCase().replace(' ', '-')}`} 
                    onClick={() => setMobileMenu(false)} 
                    className="text-lg font-bold pb-2 border-b"
                    style={{ color: 'var(--fg-primary)', borderColor: 'var(--border-color)' }}
                  >
                    {item}
                  </Link>
                ))}
              </div>
              <div className="mt-auto flex flex-col gap-4">
                <Link href="/login" onClick={() => setMobileMenu(false)} className="text-center font-bold py-3 rounded-lg border transition-transform hover:scale-95" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border-color)' }}>
                  Login
                </Link>
                <Link href="/signup" onClick={() => setMobileMenu(false)} className="text-center text-white font-bold py-3 rounded-lg transition-transform hover:scale-95" style={{ backgroundColor: '#1E1B4B' }}>
                  Start Free Store
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
}

// 2. LiveTicker
export function LiveTicker() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm border"
      style={{ backgroundColor: 'rgba(5, 150, 105, 0.1)', color: '#059669', borderColor: 'rgba(5, 150, 105, 0.2)' }}
    >
      <div className="pulse-dot bg-[#059669] w-2 h-2 rounded-full shrink-0" />
      <span>2,400+ Active Sellers • ₹1.2 Cr+ Monthly Merchant GMV</span>
    </motion.div>
  );
}

// 3. DomainClaimBar
export function DomainClaimBar() {
  const [domain, setDomain] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (domain.trim()) {
      router.push(`/signup?slug=${encodeURIComponent(domain.trim().toLowerCase())}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 w-full max-w-lg mx-auto">
      <div className="relative flex-1 flex items-center">
        <input 
          type="text" 
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="yourname" 
          className="w-full pl-4 pr-32 py-3.5 rounded-lg border focus:outline-none focus:ring-2 min-h-[44px] text-base font-semibold transition-shadow"
          style={{ 
            backgroundColor: '#FDFBF7', 
            borderColor: 'var(--border-color)', 
            color: 'var(--fg-primary)' 
          }}
          required
        />
        <span className="absolute right-4 text-sm font-semibold pointer-events-none" style={{ color: 'var(--fg-muted)' }}>
          .instant-store.in
        </span>
      </div>
      <button 
        type="submit" 
        className="px-6 py-3.5 rounded-lg text-white font-bold shadow-sm transition-transform hover:scale-95 min-h-[44px] flex-shrink-0"
        style={{ backgroundColor: '#1E1B4B' }}
      >
        Claim Store →
      </button>
    </form>
  );
}

// 4. PhoneMockup
export function PhoneMockup({ src, className = '' }: { src: string, className?: string }) {
  return (
    <div className={`relative mx-auto border-[8px] bg-[#0F172A] border-[#0F172A] rounded-[32px] shadow-lg overflow-hidden flex flex-col ${className}`} style={{ aspectRatio: '9/19.5', maxWidth: '300px', width: '100%' }}>
      {/* Notch */}
      <div className="absolute top-0 inset-x-0 h-6 flex justify-center z-10">
        <div className="w-24 h-4 bg-[#0F172A] rounded-b-xl" />
      </div>
      <div className="flex-1 w-full bg-white relative rounded-[24px] overflow-hidden">
        <iframe 
          src={src}
          className="w-full h-full border-0 absolute inset-0"
          title="Phone Preview"
        />
      </div>
    </div>
  );
}

// 5. DashboardPreview
export function DashboardPreview() {
  return (
    <div className="w-full">
      <div className="relative rounded-lg border shadow-lg overflow-hidden flex flex-col h-[350px] lg:h-[500px] w-full" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
        {/* Mock OS Bar */}
        <div className="h-10 border-b flex items-center px-4 gap-2 shrink-0" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
          <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
          <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
          <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
          <div className="mx-auto text-xs font-semibold px-4 py-1 rounded border" style={{ color: 'var(--fg-muted)', backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
            dashboard.instant-store.in
          </div>
        </div>

        {/* Live Dashboard Iframe */}
        <div className="flex-1 w-full relative" style={{ backgroundColor: 'var(--bg-primary)' }}>
          <iframe 
            src="/dashboard?demo=true"
            className="w-full h-full border-0 absolute inset-0"
            title="Live Merchant Dashboard Preview"
          />
        </div>
      </div>
    </div>
  );
}

// 6. InteractiveStorePreview
export function InteractiveStorePreview() {
  return (
    <div className="space-y-8 flex flex-col items-center w-full">
      <div className="text-center space-y-2">
        <h3 className="text-xl md:text-2xl font-extrabold" style={{ fontFamily: 'var(--font-syne, inherit)', color: 'var(--fg-primary)' }}>Experience the Customer View</h3>
        <p className="text-sm md:text-base font-medium" style={{ color: 'var(--fg-secondary)' }}>Interact with a live demo store exactly as your customers would.</p>
      </div>
      
      <div className="h-[480px] lg:h-[580px] w-full flex justify-center">
        <PhoneMockup src="/customerstore/glowwear" className="h-full" />
      </div>

      {/* External Subdomain links */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center border-t w-full max-w-md pt-6" style={{ borderColor: 'var(--border-color)' }}>
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--fg-muted)' }}>Try live subdomain:</span>
        <a 
          href="https://glowwear.instant-store.in" 
          target="_blank" 
          rel="noreferrer" 
          className="text-sm font-bold flex items-center gap-1.5 transition-colors hover:opacity-80"
          style={{ color: '#1E1B4B' }}
        >
          glowwear.instant-store.in <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}

// 7. BentoFeatureGrid
export function BentoFeatureGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
      {/* Card 1 - Direct UPI (Large, spans 2 cols desktop) */}
      <div className="card rounded-lg border shadow-sm hover:shadow-md transition-all duration-300 md:col-span-2 p-8 flex flex-col justify-center relative overflow-hidden group hover:-translate-y-0.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
        <div className="absolute top-0 right-0 p-6 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform duration-500">
          <CreditCard size={120} />
        </div>
        <div className="w-12 h-12 rounded-lg bg-[#059669]/10 flex items-center justify-center mb-6 text-[#059669]">
          <CreditCard size={24} />
        </div>
        <h3 className="text-xl lg:text-2xl font-extrabold mb-3" style={{ fontFamily: 'var(--font-syne, inherit)', color: 'var(--fg-primary)' }}>Direct UPI Payments</h3>
        <p className="text-sm lg:text-base font-medium max-w-md" style={{ color: 'var(--fg-secondary)' }}>
          0% platform fee. Money goes directly to your bank account instantly via UPI. No settlement delays, no hidden charges.
        </p>
      </div>

      {/* Card 2 - WhatsApp Order (Medium) */}
      <div className="card rounded-lg border shadow-sm hover:shadow-md transition-all duration-300 p-8 flex flex-col justify-center group hover:-translate-y-0.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
        <div className="w-12 h-12 rounded-lg bg-[#25D366]/10 flex items-center justify-center mb-6 text-[#25D366]">
          <MessageSquare size={24} />
        </div>
        <h3 className="text-lg lg:text-xl font-bold mb-3" style={{ fontFamily: 'var(--font-syne, inherit)', color: 'var(--fg-primary)' }}>WhatsApp Integrated</h3>
        <p className="text-sm font-medium" style={{ color: 'var(--fg-secondary)' }}>
          1-click customer delivery info. Orders flow straight to your WhatsApp with full details.
        </p>
      </div>

      {/* Card 3 - Mobile Catalog (Medium) */}
      <div className="card rounded-lg border shadow-sm hover:shadow-md transition-all duration-300 p-8 flex flex-col justify-center group hover:-translate-y-0.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
        <div className="w-12 h-12 rounded-lg bg-[#1E1B4B]/10 flex items-center justify-center mb-6 text-[#1E1B4B]">
          <Layout size={24} />
        </div>
        <h3 className="text-lg lg:text-xl font-bold mb-3" style={{ fontFamily: 'var(--font-syne, inherit)', color: 'var(--fg-primary)' }}>60-Second Catalog</h3>
        <p className="text-sm font-medium" style={{ color: 'var(--fg-secondary)' }}>
          Mobile-first builder. Snap photos, add prices, and go live. It’s never been easier.
        </p>
      </div>

      {/* Card 4 - Sales Analytics (Spans full width or 2 cols on lg) */}
      <div className="card rounded-lg border shadow-sm hover:shadow-md transition-all duration-300 md:col-span-2 lg:col-span-2 p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 group hover:-translate-y-0.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
        <div className="w-12 h-12 rounded-lg bg-[#F59E0B]/10 flex items-center justify-center shrink-0 text-[#F59E0B]">
          <TrendingUp size={24} />
        </div>
        <div>
          <h3 className="text-lg lg:text-xl font-bold mb-2" style={{ fontFamily: 'var(--font-syne, inherit)', color: 'var(--fg-primary)' }}>Sales & Traffic Analytics</h3>
          <p className="text-sm font-medium" style={{ color: 'var(--fg-secondary)' }}>
            Track store visits, popular products, and revenue directly from your mobile dashboard. Knowledge is power.
          </p>
        </div>
      </div>
    </div>
  );
}

// 8. FaqSection
export interface FAQItem {
  q?: string;
  a?: string;
  question?: string;
  answer?: string;
}

export function FaqSection({ faqs }: { faqs: FAQItem[] }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="space-y-4 max-w-3xl mx-auto w-full">
      {faqs.map((faq, i) => {
        const questionText = faq.q || faq.question || '';
        const answerText = faq.a || faq.answer || '';
        return (
          <div 
            key={i} 
            className="rounded-lg border overflow-hidden transition-all duration-300" 
            style={{ backgroundColor: 'var(--bg-surface, #F4EAE1)', borderColor: 'var(--border-color, #E8E6E1)' }}
          >
            <button
              className="w-full flex items-center justify-between p-5 md:p-6 text-left group min-h-[44px]"
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
            >
              <span className="text-base font-bold transition-colors group-hover:opacity-80" style={{ color: 'var(--fg-primary)' }}>{questionText}</span>
              <motion.div 
                animate={{ rotate: openFaq === i ? 180 : 0 }} 
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <ChevronDown size={20} style={{ color: 'var(--fg-muted)' }} className="group-hover:opacity-80 transition-opacity" />
              </motion.div>
            </button>
            <AnimatePresence>
              {openFaq === i && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-5 md:px-6 pb-5 md:pb-6 text-sm font-medium leading-relaxed" style={{ color: 'var(--fg-secondary)' }}>
                    {answerText}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

// 9. PartnerMarquee
export function PartnerMarquee() {
  const [logos, setLogos] = useState<PartnerLogoData[]>([]);

  useEffect(() => {
    const fetchLogos = async () => {
      try {
        const data = await getPartnerLogos();
        setLogos(data);
      } catch (err) {
        console.error('Failed to fetch logos:', err);
      }
    };
    fetchLogos();
  }, []);

  return (
    <div className="relative w-full overflow-hidden flex select-none py-6 border-y" style={{ borderColor: 'var(--border-color)' }}>
      {logos.length === 0 ? (
        <div className="marquee-container flex gap-8">
          {[
            'Mahi Collection', 'GlowWear', 'Assam Crafts',
            'Mahi Collection', 'GlowWear', 'Assam Crafts',
            'Mahi Collection', 'GlowWear', 'Assam Crafts',
            'Mahi Collection', 'GlowWear', 'Assam Crafts',
            'Mahi Collection', 'GlowWear', 'Assam Crafts'
          ].map((logo, i) => (
            <span key={i} className="text-sm font-extrabold font-mono tracking-widest uppercase shrink-0 px-4" style={{ color: 'var(--fg-muted)' }}>
              {logo}
            </span>
          ))}
        </div>
      ) : (
        <div className="marquee-container flex gap-12 items-center">
          {(logos.length > 0 ? Array.from({ length: Math.ceil(15 / logos.length) }).flatMap(() => logos) : []).map((logo, i) => (
            <div key={i} className="h-8 sm:h-10 flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity duration-300 shrink-0 px-4 filter grayscale hover:grayscale-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo.logoUrl} alt={logo.name} className="h-full object-contain max-w-[120px]" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
