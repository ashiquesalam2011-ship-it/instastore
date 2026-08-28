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
    bg: '#FFFFFF',
    textColor: '#1F2937',
    badge: 'Popular',
    logo: () => (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
      </svg>
    )
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    scheme: 'phonepe://pay',
    bg: '#5F259F',
    textColor: '#FFFFFF',
    badge: 'Instant',
    logo: () => (
      <div className="w-6 h-6 rounded-full bg-[#5F259F] flex items-center justify-center text-white font-extrabold text-xs">
        पे
      </div>
    )
  },
  {
    id: 'paytm',
    name: 'Paytm UPI',
    scheme: 'paytmmp://pay',
    bg: '#00BAF2',
    textColor: '#002E6E',
    badge: 'Fast',
    logo: () => (
      <div className="w-6 h-6 rounded-md bg-[#002E6E] flex items-center justify-center text-[#00BAF2] font-black text-[9px] tracking-tighter">
        PAYTM
      </div>
    )
  },
  {
    id: 'bhim',
    name: 'BHIM UPI',
    scheme: 'bhim://pay',
    bg: '#007A3D',
    textColor: '#FFFFFF',
    logo: () => (
      <div className="w-6 h-6 rounded-md bg-[#007A3D] flex items-center justify-center text-white font-black text-[8px]">
        BHIM
      </div>
    )
  },
  {
    id: 'cred',
    name: 'CRED Pay',
    scheme: 'cred://pay',
    bg: '#111827',
    textColor: '#FFFFFF',
    logo: () => (
      <div className="w-6 h-6 rounded-md bg-black border border-white/20 flex items-center justify-center text-white font-black text-[9px]">
        CRED
      </div>
    )
  },
  {
    id: 'amazon',
    name: 'Amazon Pay',
    scheme: 'amazonpay://pay',
    bg: '#FF9900',
    textColor: '#111827',
    logo: () => (
      <div className="w-6 h-6 rounded-md bg-[#232F3E] flex items-center justify-center text-[#FF9900] font-black text-[9px]">
        aPay
      </div>
    )
  },
  {
    id: 'fampay',
    name: 'FamPay',
    scheme: 'fampay://pay',
    bg: '#FFD700',
    textColor: '#000000',
    logo: () => (
      <div className="w-6 h-6 rounded-md bg-[#FFD700] text-black flex items-center justify-center font-black text-[9px]">
        FAM
      </div>
    )
  },
  {
    id: 'navi',
    name: 'Navi UPI',
    scheme: 'navi://pay',
    bg: '#0284C7',
    textColor: '#FFFFFF',
    logo: () => (
      <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center font-black text-[9px]">
        NAVI
      </div>
    )
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Pay',
    scheme: 'whatsapp://pay',
    bg: '#25D366',
    textColor: '#FFFFFF',
    logo: () => (
      <div className="w-6 h-6 rounded-md bg-[#25D366] text-white flex items-center justify-center font-black text-[9px]">
        WA
      </div>
    )
  },
  {
    id: 'mobikwik',
    name: 'MobiKwik',
    scheme: 'mobikwik://pay',
    bg: '#0083CA',
    textColor: '#FFFFFF',
    logo: () => (
      <div className="w-6 h-6 rounded-md bg-[#0083CA] text-white flex items-center justify-center font-black text-[9px]">
        MOBI
      </div>
    )
  },
  {
    id: 'supermoney',
    name: 'super.money',
    scheme: 'supermoney://pay',
    bg: '#EC4899',
    textColor: '#FFFFFF',
    logo: () => (
      <div className="w-6 h-6 rounded-md bg-[#EC4899] text-white flex items-center justify-center font-black text-[9px]">
        SUPER
      </div>
    )
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    scheme: 'jupiter://pay',
    bg: '#F97316',
    textColor: '#FFFFFF',
    logo: () => (
      <div className="w-6 h-6 rounded-md bg-[#F97316] text-white flex items-center justify-center font-black text-[9px]">
        JUP
      </div>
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

  const cleanStoreName = store.name || 'Store';
  const cleanUpiId = (store.upiId || '').trim();
  const cleanPhone = (store.whatsapp || '').replace(/[^0-9]/g, '');

  // Universal UPI Intent Deep Link URL
  const genericUpiUrl = `upi://pay?pa=${cleanUpiId}&pn=${encodeURIComponent(cleanStoreName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(`Order ${cleanStoreName}`)}`;

  // Dynamic QR code generator URL (using standard secure API)
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(genericUpiUrl)}&margin=10`;

  const handleLaunchApp = (app: UpiAppConfig) => {
    if (!cleanUpiId) {
      toast.error('Store UPI ID not configured');
      return;
    }

    const appSpecificUrl = `${app.scheme}?pa=${cleanUpiId}&pn=${encodeURIComponent(cleanStoreName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(`Order ${cleanStoreName}`)}`;

    // Try app-specific intent, fallback to generic intent
    window.location.href = appSpecificUrl;
    setTimeout(() => {
      window.location.href = genericUpiUrl;
    }, 600);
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
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-[220px] overflow-y-auto no-scrollbar pr-0.5">
                {UPI_APPS.map(app => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => handleLaunchApp(app)}
                    className="p-2.5 rounded-lg border border-[#E8E6E1] bg-white hover:border-[#1E1B4B] hover:shadow-xs flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer relative group"
                  >
                    {app.badge && (
                      <span className="absolute -top-1.5 -right-1 px-1.5 py-0.2 rounded-full bg-[#059669] text-white text-[7px] font-black uppercase tracking-tighter">
                        {app.badge}
                      </span>
                    )}
                    <app.logo />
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
