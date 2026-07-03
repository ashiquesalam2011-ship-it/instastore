'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, ChevronDown, Loader2 } from 'lucide-react';
import { getPlatformSettings } from '@/lib/admin-operations';

// ── NAVBAR CLIENT COMPONENT ──
export function Navbar() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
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
  );
}

// ── DASHBOARD PREVIEW CLIENT COMPONENT ──
export function DashboardPreview() {
  const [previewSrc, setPreviewSrc] = useState<string>("/premium_saas_dashboard_mockup_1778509028504.png");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getPlatformSettings();
        if (data?.dashboardPreview) {
          setPreviewSrc(data.dashboardPreview);
        }
      } catch (err) {
        console.warn("Failed to fetch dashboard preview settings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  return (
    <div className="lg:col-span-8 relative group">
      <div className="relative glass-card p-1.5 md:p-4 border-white/10 shadow-3xl overflow-hidden rounded-[1.5rem] md:rounded-[2.5rem]">
        <div className="bg-[#0d0404] rounded-[1.2rem] md:rounded-[2rem] overflow-hidden border border-white/5 relative aspect-[16/10]">
          <Image 
            src={previewSrc} 
            alt="Merchant Dashboard Preview" 
            fill 
            priority
            className={`object-cover transition-all duration-700 ${loading ? 'scale-105 blur-[2px] opacity-75' : 'scale-100 blur-0 opacity-100'}`}
          />
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/10">
              <Loader2 className="w-8 h-8 text-[#dc143c] animate-spin" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── FAQ SECTION CLIENT COMPONENT ──
interface FAQItem {
  q: string;
  a: string;
}

export function FaqSection({ faqs }: { faqs: FAQItem[] }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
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
            <div className="px-5 md:px-8 pb-5 md:pb-8 text-[10px] md:text-base text-[#a8908a] font-medium leading-relaxed animate-in fade-in duration-300">
              {faq.a}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
