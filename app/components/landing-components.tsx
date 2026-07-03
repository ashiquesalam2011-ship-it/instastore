'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, ChevronDown, Check, ArrowRight, ShieldCheck, ShoppingCart, MessageSquare, CreditCard, Sparkles, Layout, Globe, TrendingUp, ExternalLink } from 'lucide-react';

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
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm py-3' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Image 
            src="/logo.png" 
            alt="Instant Store Logo" 
            width={32} 
            height={32} 
            className="rounded-lg shadow-sm group-hover:scale-105 transition-transform"
          />
          <span className="text-xl font-bold tracking-tight text-slate-900">Instant Store</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {['Features', 'Dashboard', 'Pricing', 'FAQ'].map((item) => (
            <a 
              key={item} 
              href={`#${item.toLowerCase()}`} 
              className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
            >
              {item}
            </a>
          ))}
          <div className="w-px h-4 bg-slate-200" />
          <Link href="/login" className="text-sm font-semibold text-slate-700 hover:text-indigo-600 transition-colors">Login</Link>
          <Link href="/signup" className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-bold shadow-sm hover:bg-indigo-700 transition-all">
            Get Started
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-slate-700 p-2" onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileMenu && (
        <div className="md:hidden fixed inset-x-0 top-[64px] bg-white border-b border-slate-100 p-6 flex flex-col gap-4 shadow-lg animate-in slide-in-from-top duration-300 z-[100]">
          {['Features', 'Dashboard', 'Pricing', 'FAQ'].map((item) => (
            <a 
              key={item} 
              href={`#${item.toLowerCase()}`} 
              onClick={() => setMobileMenu(false)} 
              className="text-lg font-semibold text-slate-800 py-2 border-b border-slate-50"
            >
              {item}
            </a>
          ))}
          <div className="flex flex-col gap-3 mt-4">
            <Link href="/login" onClick={() => setMobileMenu(false)} className="text-center text-slate-700 font-semibold py-3 border border-slate-200 rounded-lg">Login</Link>
            <Link href="/signup" onClick={() => setMobileMenu(false)} className="text-center bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700">Create Account</Link>
          </div>
        </div>
      )}
    </nav>
  );
}

// ── HIGH-FIDELITY MERCHANT DASHBOARD PREVIEW ──
export function DashboardPreview() {
  return (
    <div className="lg:col-span-8 w-full">
      <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden flex flex-col aspect-[16/10] min-h-[400px] sm:min-h-[500px]">
        {/* Mock OS Bar */}
        <div className="h-8 bg-slate-50 border-b border-slate-100 flex items-center px-4 gap-2 shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
          <div className="mx-auto text-[10px] text-slate-400 font-mono">dashboard.instant-store.in</div>
        </div>

        {/* Live Dashboard Iframe */}
        <div className="flex-1 w-full bg-white relative">
          <iframe 
            src="/dashboard"
            className="w-full h-full border-0 absolute inset-0"
            title="Live Merchant Dashboard Preview"
          />
        </div>
      </div>
    </div>
  );
}

// ── INTERACTIVE STORE PREVIEW WIDGET ──
export function InteractiveStorePreview() {
  const [selectedStore, setSelectedStore] = useState<'glowwear' | 'swastika'>('glowwear');

  return (
    <div className="space-y-6">
      <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl shadow-xl overflow-hidden flex flex-col aspect-[16/11] min-h-[450px] sm:min-h-[580px]">
        {/* Demo Selector Header */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between shrink-0 flex-wrap gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">View Demo Store:</span>
          <div className="flex gap-1.5">
            <button 
              onClick={() => setSelectedStore('glowwear')}
              className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${selectedStore === 'glowwear' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-800'}`}
            >
              GlowWear
            </button>
            <button 
              onClick={() => setSelectedStore('swastika')}
              className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${selectedStore === 'swastika' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-800'}`}
            >
              Swastika Arts
            </button>
          </div>
        </div>

        {/* Mock Browser Header */}
        <div className="bg-white border-b border-slate-200/60 px-4 py-3 flex items-center gap-2 shrink-0">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <div className="w-3 h-3 rounded-full bg-green-400" />
          <div className="flex-1 max-w-sm mx-auto bg-slate-100/80 border border-slate-200/20 py-1.5 px-4 rounded-lg flex items-center justify-center gap-1.5 font-mono">
            <Globe size={11} className="text-slate-400" />
            <span className="text-[10px] font-bold text-slate-500 font-mono">
              {selectedStore === 'glowwear' ? 'glowwear.instant-store.in' : 'swastika-arts.instant-store.in'}
            </span>
          </div>
        </div>

        {/* Live Storefront Iframe */}
        <div className="flex-1 w-full bg-white relative">
          <iframe 
            src={selectedStore === 'glowwear' ? '/customerstore/glowwear' : '/customerstore/swastika-arts'}
            className="w-full h-full border-0 absolute inset-0"
            title="Live Storefront Preview"
          />
        </div>
      </div>

      {/* External Subdomain links */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center mt-8 pt-4 border-t border-slate-100">
        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Try live subdomains:</span>
        <div className="flex flex-wrap justify-center gap-6">
          <a 
            href="https://glowwear.instant-store.in" 
            target="_blank" 
            rel="noreferrer" 
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 transition-colors"
          >
            glowwear.instant-store.in <ExternalLink size={12} />
          </a>
          <a 
            href="https://swastika-arts.instant-store.in" 
            target="_blank" 
            rel="noreferrer" 
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 transition-colors"
          >
            swastika-arts.instant-store.in <ExternalLink size={12} />
          </a>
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
    <div className="space-y-4 max-w-3xl mx-auto">
      {faqs.map((faq, i) => (
        <div key={i} className="bg-white border border-slate-200/60 rounded-xl overflow-hidden shadow-sm transition-all duration-300">
          <button
            className="w-full flex items-center justify-between p-5 md:p-6 text-left group"
            onClick={() => setOpenFaq(openFaq === i ? null : i)}
          >
            <span className="text-sm font-bold text-slate-800 hover:text-indigo-600 transition-colors">{faq.q}</span>
            <div className={`transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`}>
              <ChevronDown size={14} className="text-slate-400 group-hover:text-slate-700" />
            </div>
          </button>
          {openFaq === i && (
            <div className="px-5 md:px-6 pb-5 md:pb-6 text-xs text-slate-500 font-semibold leading-relaxed animate-in fade-in duration-300">
              {faq.a}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
