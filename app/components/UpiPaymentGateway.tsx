'use client';

import React, { useState } from 'react';
import { 
  Check, Copy, QrCode, Smartphone, ExternalLink, ShieldCheck, 
  Sparkles, CheckCircle2, Phone, ArrowRight, Download, Info
} from 'lucide-react';
import toast from 'react-hot-toast';
import { StoreData } from '@/lib/store-operations';

interface UpiPaymentGatewayProps {
  store: StoreData;
  amount: number;
  orderId?: string;
  customerName?: string;
  customerPhone?: string;
  hasCod?: boolean;
  paymentMethod: 'upi' | 'cod';
  onSelectPaymentMethod: (method: 'upi' | 'cod') => void;
  onConfirmOrder: () => void;
  submitting: boolean;
  buttonColor?: string;
}

interface UpiAppConfig {
  id: string;
  name: string;
  scheme: string;
  pkg?: string;
  bg: string;
  textColor: string;
  badge?: string;
  logo: (props: { className?: string }) => React.ReactNode;
}

const UPI_APPS: UpiAppConfig[] = [
  {
    id: 'gpay',
    name: 'Google Pay',
    scheme: 'gpay://upi/pay',
    pkg: 'com.google.android.apps.nps',
    bg: '#FFFFFF',
    textColor: '#1F2937',
    badge: 'Popular',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none">
        <path d="M43.6 20.4H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.2 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.2-.1-2.4-.4-3.6z" fill="#4285F4"/>
        <path d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.2 6.1 29.4 4 24 4c-7.9 0-14.7 4.4-17.7 10.7z" fill="#EA4335"/>
        <path d="M24 44c5.3 0 10.1-1.8 13.7-5l-6.3-5.2c-2.1 1.4-4.6 2.2-7.4 2.2-5.3 0-9.7-3.3-11.3-8l-6.6 5.1C9.2 39.5 16 44 24 44z" fill="#34A853"/>
        <path d="M43.6 20.4H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.1 5.6l6.3 5.2c3.7-3.4 6-8.5 6.5-14.8.1-1.2 0-2.4-.1-3.6z" fill="#FBBC05"/>
      </svg>
    )
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    scheme: 'phonepe://pay',
    pkg: 'com.phonepe.app',
    bg: '#5F259F',
    textColor: '#FFFFFF',
    badge: 'Instant',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8">
        <circle cx="24" cy="24" r="23" fill="#5F259F"/>
        <path d="M27.8 14.5h-5.9c-2.9 0-5.3 2.4-5.3 5.3v14.7c0 .8.7 1.5 1.5 1.5h2.8c.8 0 1.5-.7 1.5-1.5v-6.2h5.4c4.6 0 8.3-3.7 8.3-8.3s-3.7-5.5-8.3-5.5zm-.3 8.3h-5.1v-3.7h5.1c1.8 0 3.3 1.1 3.3 1.8 0 .8-1.5 1.9-3.3 1.9z" fill="#FFFFFF"/>
        <path d="M34.2 27.2l-6.4 8.8h-4.8l6.4-8.8z" fill="#00FFA3"/>
      </svg>
    )
  },
  {
    id: 'paytm',
    name: 'Paytm UPI',
    scheme: 'paytmmp://pay',
    pkg: 'net.one97.paytm',
    bg: '#002E6E',
    textColor: '#00BAF2',
    badge: 'Fast',
    logo: () => (
      <svg viewBox="0 0 64 32" className="w-9 h-6">
        <rect width="64" height="32" rx="6" fill="#002E6E"/>
        <text x="7" y="21" fill="#FFFFFF" fontFamily="sans-serif" fontWeight="900" fontSize="13" letterSpacing="-0.5">Pay</text>
        <text x="32" y="21" fill="#00BAF2" fontFamily="sans-serif" fontWeight="900" fontSize="13" letterSpacing="-0.5">tm</text>
      </svg>
    )
  },
  {
    id: 'bhim',
    name: 'BHIM UPI',
    scheme: 'bhim://pay',
    pkg: 'in.org.npci.upiapp',
    bg: '#007A3D',
    textColor: '#FFFFFF',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8">
        <rect width="48" height="48" rx="10" fill="#007A3D"/>
        <path d="M12 28l12-16 12 16H12z" fill="#FF9933"/>
        <path d="M16 28h16l-8 10-8-10z" fill="#FFFFFF"/>
        <circle cx="24" cy="27" r="2.5" fill="#000080"/>
      </svg>
    )
  },
  {
    id: 'cred',
    name: 'CRED Pay',
    scheme: 'cred://pay',
    pkg: 'com.dreamplug.androidapp',
    bg: '#000000',
    textColor: '#FFFFFF',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8">
        <rect width="48" height="48" rx="10" fill="#000000"/>
        <path d="M15 13h18c1.1 0 2 .9 2 2v14c0 3.3-2.7 6-6 6H15V13z" fill="none" stroke="#FFFFFF" strokeWidth="3.5"/>
        <path d="M21 19h8c1.1 0 2 .9 2 2v4c0 1.7-1.3 3-3 3h-7V19z" fill="none" stroke="#FFFFFF" strokeWidth="3"/>
        <circle cx="24" cy="24" r="2" fill="#FFFFFF"/>
      </svg>
    )
  },
  {
    id: 'amazon',
    name: 'Amazon Pay',
    scheme: 'amazonpay://pay',
    pkg: 'in.amazon.mShop.android.shopping',
    bg: '#232F3E',
    textColor: '#FF9900',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8">
        <rect width="48" height="48" rx="10" fill="#232F3E"/>
        <path d="M18 16v12c0 2.2 1.8 4 4 4h4" stroke="#FF9900" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <path d="M14 34c6 4 14 4 20 0" stroke="#FF9900" strokeWidth="3" strokeLinecap="round" fill="none"/>
        <path d="M32 32l3 2-2 3" fill="#FF9900"/>
      </svg>
    )
  },
  {
    id: 'fampay',
    name: 'FamPay',
    scheme: 'fampay://pay',
    pkg: 'com.fampay.in',
    bg: '#FFD700',
    textColor: '#000000',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8">
        <rect width="48" height="48" rx="10" fill="#FFD700"/>
        <text x="24" y="30" textAnchor="middle" fill="#000000" fontFamily="sans-serif" fontWeight="900" fontSize="13" letterSpacing="0.5">FAM</text>
      </svg>
    )
  },
  {
    id: 'navi',
    name: 'Navi UPI',
    scheme: 'navi://pay',
    pkg: 'com.navi.finance',
    bg: '#0284C7',
    textColor: '#FFFFFF',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8">
        <rect width="48" height="48" rx="10" fill="#0284C7"/>
        <path d="M15 32V16l18 16V16" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    )
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Pay',
    scheme: 'whatsapp://pay',
    pkg: 'com.whatsapp',
    bg: '#25D366',
    textColor: '#FFFFFF',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8">
        <rect width="48" height="48" rx="10" fill="#25D366"/>
        <path d="M34 27.5c-.5-.3-2.9-1.4-3.3-1.6-.4-.2-.8-.3-1.1.3s-1.3 1.6-1.6 1.9c-.3.4-.6.4-1.1.2-3.1-1.3-5.2-3.4-6.5-6.5-.2-.5 0-.8.2-1.1.3-.3 1.6-1.3 1.9-1.6.3-.3.2-.7.1-1.1-.2-.4-1.3-3.2-1.8-4.4-.5-1.1-.9-.9-1.3-.9H19c-.4 0-1 .2-1.5.8-1.7 1.8-1.7 4.7 0 7.5 3.3 5.3 7.8 8.8 13.6 9.6.7.1 1.6.1 2.3-.3.9-.5 2-2.1 2.3-2.9.3-.9.3-1.6.1-1.8-.2-.1-.6-.2-1.8-.9z" fill="#FFFFFF"/>
      </svg>
    )
  },
  {
    id: 'mobikwik',
    name: 'MobiKwik',
    scheme: 'mobikwik://pay',
    pkg: 'com.mobikwik_new',
    bg: '#0083CA',
    textColor: '#FFFFFF',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8">
        <rect width="48" height="48" rx="10" fill="#0083CA"/>
        <path d="M14 32V16l10 10 10-10v16" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    )
  },
  {
    id: 'supermoney',
    name: 'super.money',
    scheme: 'supermoney://pay',
    pkg: 'com.supermoney.app',
    bg: '#EC4899',
    textColor: '#FFFFFF',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8">
        <rect width="48" height="48" rx="10" fill="#18181B"/>
        <circle cx="24" cy="24" r="14" fill="#EC4899"/>
        <text x="24" y="28" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontWeight="900" fontSize="13">S</text>
      </svg>
    )
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    scheme: 'jupiter://pay',
    pkg: 'money.jupiter',
    bg: '#F97316',
    textColor: '#FFFFFF',
    logo: () => (
      <svg viewBox="0 0 48 48" className="w-8 h-8">
        <rect width="48" height="48" rx="10" fill="#F97316"/>
        <circle cx="24" cy="24" r="12" fill="#FFFFFF"/>
        <circle cx="24" cy="24" r="7" fill="#F97316"/>
      </svg>
    )
  },
];

export function UpiPaymentGateway({
  store,
  amount,
  orderId,
  hasCod = false,
  paymentMethod,
  onSelectPaymentMethod,
  onConfirmOrder,
  submitting,
  buttonColor = '#1E1B4B',
}: UpiPaymentGatewayProps) {
  const [activeTab, setActiveTab] = useState<'apps' | 'qr' | 'manual'>(store.upiId ? 'apps' : 'manual');
  const [copiedId, setCopiedId] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const cleanStoreName = (store.name || 'Store').replace(/[^a-zA-Z0-9 ]/g, '').trim() || 'Store';
  const cleanUpiId = (store.upiId || '').trim();
  const cleanPhone = (store.whatsapp || '').replace(/[^0-9]/g, '');

  // Universal UPI Intent Deep Link URL
  const genericUpiQuery = `pa=${encodeURIComponent(cleanUpiId)}&pn=${encodeURIComponent(cleanStoreName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(`Order_${cleanStoreName.replace(/\s+/g, '')}`)}&mode=02&purpose=00`;
  const genericUpiUrl = `upi://pay?${genericUpiQuery}`;

  // Dynamic QR code generator URL (using standard secure API)
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(genericUpiUrl)}&margin=10`;

  const handleLaunchApp = (app: UpiAppConfig) => {
    if (!cleanUpiId) {
      toast.error('Store UPI ID not configured');
      return;
    }

    let targetUrl = genericUpiUrl;
    
    // On Android devices, trigger direct package intent
    if (typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent) && app.pkg) {
      targetUrl = `intent://pay?${genericUpiQuery}#Intent;scheme=upi;package=${app.pkg};end`;
    }

    window.location.href = targetUrl;
  };

  const handleCopyUpiId = () => {
    if (!cleanUpiId) return;
    navigator.clipboard.writeText(cleanUpiId);
    setCopiedId(true);
    toast.success('UPI ID copied! Open your UPI app and paste.');
    setTimeout(() => setCopiedId(false), 2500);
  };

  const handleCopyPhone = () => {
    if (!cleanPhone) return;
    navigator.clipboard.writeText(cleanPhone);
    setCopiedPhone(true);
    toast.success('Phone number copied for Paytm/PhonePe transfer!');
    setTimeout(() => setCopiedPhone(false), 2500);
  };

  return (
    <div className="flex flex-col gap-4 font-['Plus_Jakarta_Sans',sans-serif]">
      {/* ── 1. Top Gateway Branding Bar ── */}
      <div className="rounded-xl border border-[#E8E6E1] bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-[#F1EFE9]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1E1B4B] text-white flex items-center justify-center font-extrabold text-sm overflow-hidden shrink-0 shadow-xs">
              {store.logo ? (
                <img src={store.logo} alt={store.name} className="w-full h-full object-cover" />
              ) : (
                store.name?.[0]?.toUpperCase() || 'S'
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="font-extrabold text-sm text-[#0F172A] leading-tight truncate max-w-[180px] sm:max-w-[240px]">
                  {store.name}
                </h4>
                <div className="w-4 h-4 rounded-full bg-blue-500 text-white flex items-center justify-center text-[9px] shrink-0" title="Verified Merchant">
                  ✓
                </div>
              </div>
              <p className="text-[10px] text-[#64748b] font-medium mt-0.5 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Direct Instant UPI Gateway • 0% Fee
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-wider block">Payable</span>
            <span className="font-['JetBrains_Mono'] font-extrabold text-lg text-[#059669]">
              ₹{amount}
            </span>
          </div>
        </div>

        {/* Method Toggle (UPI vs COD) */}
        {hasCod && (
          <div className="grid grid-cols-2 gap-2 mt-3 pt-1">
            <button
              type="button"
              onClick={() => onSelectPaymentMethod('upi')}
              className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${paymentMethod === 'upi' ? 'border-[#1E1B4B] bg-[#1E1B4B] text-white shadow-xs' : 'border-[#E8E6E1] bg-[#FDFBF7] text-[#64748b] hover:text-[#0F172A]'}`}
            >
              ⚡ Pay via UPI
            </button>
            <button
              type="button"
              onClick={() => onSelectPaymentMethod('cod')}
              className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${paymentMethod === 'cod' ? 'border-[#059669] bg-[#059669] text-white shadow-xs' : 'border-[#E8E6E1] bg-[#FDFBF7] text-[#64748b] hover:text-[#0F172A]'}`}
            >
              💵 Cash on Delivery
            </button>
          </div>
        )}
      </div>

      {/* ── 2. Payment Interface Content ── */}
      {paymentMethod === 'cod' ? (
        <div className="p-5 rounded-xl border border-emerald-200 bg-emerald-50/60 flex flex-col gap-3 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-[#059669] flex items-center justify-center mx-auto">
            💵
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#0F172A]">Cash on Delivery (COD) Selected</h4>
            <p className="text-xs text-[#64748b] max-w-xs mx-auto mt-1 leading-relaxed">
              No advance payment needed. Pay ₹{amount} in cash to the delivery partner when your package arrives.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E8E6E1] bg-[#FDFBF7] p-4 flex flex-col gap-4 shadow-xs">
          {/* Sub-tabs: UPI Apps | QR Code | Manual ID */}
          <div className="flex border-b border-[#E8E6E1] pb-2 gap-1 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab('apps')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${activeTab === 'apps' ? 'bg-[#1E1B4B] text-white' : 'text-[#64748b] hover:text-[#0F172A] bg-white border border-[#E8E6E1]'}`}
            >
              <Smartphone size={13} /> 1-Tap UPI Apps ({UPI_APPS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('qr')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${activeTab === 'qr' ? 'bg-[#1E1B4B] text-white' : 'text-[#64748b] hover:text-[#0F172A] bg-white border border-[#E8E6E1]'}`}
            >
              <QrCode size={13} /> Scan QR Code
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manual')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${activeTab === 'manual' ? 'bg-[#1E1B4B] text-white' : 'text-[#64748b] hover:text-[#0F172A] bg-white border border-[#E8E6E1]'}`}
            >
              <Copy size={13} /> UPI ID / Mobile
            </button>
          </div>

          {/* ── TAB 1: 1-Tap UPI Apps Grid ── */}
          {activeTab === 'apps' && (
            <div className="flex flex-col gap-3">
              {/* Primary Universal Intent Button */}
              <a
                href={genericUpiUrl}
                className="w-full h-12 rounded-lg bg-[#1E1B4B] hover:bg-black text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md active:scale-98 transition-all text-center"
              >
                <ExternalLink size={16} /> Open Any Installed UPI App
              </a>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-[#E8E6E1]" />
                <span className="shrink-0 mx-3 text-[10px] uppercase font-bold tracking-widest text-[#94A3B8]">Or Select Specific App</span>
                <div className="flex-grow border-t border-[#E8E6E1]" />
              </div>

              {/* 12+ UPI Apps Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-[250px] overflow-y-auto no-scrollbar p-1">
                {UPI_APPS.map(app => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => handleLaunchApp(app)}
                    className="p-2.5 pt-3 rounded-xl border border-[#E8E6E1] bg-white hover:border-[#1E1B4B] hover:shadow-xs flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer relative group min-h-[76px]"
                  >
                    {app.badge && (
                      <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-[#059669] text-white text-[7px] font-black uppercase tracking-tight shadow-xs">
                        {app.badge}
                      </span>
                    )}
                    <div className="shrink-0 flex items-center justify-center">
                      <app.logo />
                    </div>
                    <span className="text-[10px] font-extrabold text-[#0F172A] text-center leading-tight truncate w-full">
                      {app.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── TAB 2: Dynamic QR Code ── */}
          {activeTab === 'qr' && (
            <div className="flex flex-col items-center text-center gap-3 py-1">
              <div className="p-3 bg-white border-2 border-[#1E1B4B] rounded-2xl shadow-md relative group">
                <img
                  src={qrCodeUrl}
                  alt="UPI QR Code"
                  className="w-44 h-44 rounded-lg object-contain mx-auto"
                />
                {store.logo && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-white shadow-md overflow-hidden">
                      <img src={store.logo} alt="Logo" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-[#0F172A]">
                  Scan with GPay, PhonePe, Paytm, BHIM or any Banking App
                </p>
                <p className="text-[11px] text-[#64748b] mt-0.5 max-w-xs">
                  Tip: On mobile, take a screenshot of this QR and upload it inside your UPI scanner!
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyUpiId}
                  className="px-4 py-2 rounded-lg bg-white border border-[#E8E6E1] text-[#0F172A] text-xs font-bold flex items-center gap-1.5 shadow-xs hover:bg-[#F4EAE1]"
                >
                  <Copy size={13} /> {copiedId ? 'Copied!' : 'Copy UPI ID'}
                </button>
                <a
                  href={qrCodeUrl}
                  target="_blank"
                  download="upi-qr.png"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-[#1E1B4B] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs hover:opacity-90"
                >
                  <Download size={13} /> Save QR
                </a>
              </div>
            </div>
          )}

          {/* ── TAB 3: UPI ID & Mobile Transfer ── */}
          {activeTab === 'manual' && (
            <div className="flex flex-col gap-3">
              {/* UPI ID Box */}
              <div className="p-3.5 rounded-lg border border-[#E8E6E1] bg-white flex items-center justify-between shadow-xs">
                <div className="overflow-hidden mr-2">
                  <span className="text-[9px] uppercase font-black text-[#94A3B8] tracking-wider block">Merchant UPI ID</span>
                  <span className="font-['JetBrains_Mono'] font-extrabold text-sm text-[#0F172A] truncate block mt-0.5">
                    {cleanUpiId || 'Not configured'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpiId}
                  className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${copiedId ? 'bg-[#059669] text-white' : 'bg-[#1E1B4B] text-white hover:bg-black'}`}
                >
                  {copiedId ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId ? 'Copied' : 'Copy ID'}
                </button>
              </div>

              {/* Direct Mobile Number Pay Option (Solves Paytm Protect alert!) */}
              {cleanPhone && (
                <div className="p-3.5 rounded-lg border border-blue-200 bg-blue-50/50 flex items-center justify-between shadow-xs">
                  <div className="overflow-hidden mr-2">
                    <span className="text-[9px] uppercase font-black text-blue-600 tracking-wider flex items-center gap-1">
                      <Phone size={10} /> Pay via Mobile Number (Paytm / PhonePe)
                    </span>
                    <span className="font-['JetBrains_Mono'] font-extrabold text-sm text-[#0F172A] truncate block mt-0.5">
                      {cleanPhone}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${copiedPhone ? 'bg-[#059669] text-white' : 'bg-[#0284C7] text-white hover:bg-[#0369A1]'}`}
                  >
                    {copiedPhone ? <Check size={14} /> : <Copy size={14} />}
                    {copiedPhone ? 'Copied' : 'Copy Number'}
                  </button>
                </div>
              )}

              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-start gap-2">
                <Info size={14} className="shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Paste the UPI ID or Mobile Number into any UPI app (Google Pay, PhonePe, Paytm), complete payment of <strong>₹{amount}</strong>, then tap Confirm & Place Order below!
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── 3. Bottom Confirm & Place Order Action ── */}
      <div className="flex flex-col gap-2 pt-1">
        <button
          type="button"
          onClick={onConfirmOrder}
          disabled={submitting}
          className="w-full h-12 rounded-lg text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md active:scale-98 transition-all disabled:opacity-60 cursor-pointer"
          style={{ backgroundColor: paymentMethod === 'cod' ? '#059669' : buttonColor }}
        >
          {submitting ? (
            <span className="flex items-center gap-2">Submitting order...</span>
          ) : paymentMethod === 'cod' ? (
            <><CheckCircle2 size={18} /> Place Order (Cash on Delivery)</>
          ) : (
            <><ShieldCheck size={18} /> Confirm & Place Order</>
          )}
        </button>
      </div>
    </div>
  );
}
