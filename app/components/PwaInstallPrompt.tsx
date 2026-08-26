'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Smartphone, Share, PlusSquare, Check } from 'lucide-react';
import BrandLogo from './BrandLogo';

export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // Check if already in standalone mode
    if (typeof window !== 'undefined') {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
      if (isStandalone) {
        setInstalled(true);
        return;
      }

      // Detect iOS Safari
      const userAgent = window.navigator.userAgent.toLowerCase();
      const iosDevice = /iphone|ipad|ipod/.test(userAgent);
      setIsIOS(iosDevice);

      // Check dismissal timestamp
      const lastDismissed = localStorage.getItem('instastore_pwa_dismissed');
      const shouldShow = !lastDismissed || (Date.now() - parseInt(lastDismissed, 10) > 3 * 24 * 60 * 60 * 1000); // 3 days

      const handleBeforeInstall = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
        if (shouldShow) {
          setTimeout(() => setShowPrompt(true), 2500); // slight delay after login/dashboard load
        }
      };

      window.addEventListener('beforeinstallprompt', handleBeforeInstall);

      // Fallback for iOS Safari after delay
      if (iosDevice && shouldShow) {
        const timer = setTimeout(() => setShowPrompt(true), 3500);
        return () => clearTimeout(timer);
      }

      return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    }
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setInstalled(true);
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      setShowIOSGuide(true);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setShowIOSGuide(false);
    try {
      localStorage.setItem('instastore_pwa_dismissed', Date.now().toString());
    } catch (e) {
      console.error(e);
    }
  };

  if (installed) return null;

  return (
    <>
      <AnimatePresence>
        {showPrompt && !showIOSGuide && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-96 z-[999] bg-[#1E1B4B] text-white p-4 rounded-xl shadow-2xl border border-indigo-500/20 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-white p-1 flex items-center justify-center shrink-0 shadow-md">
                  <BrandLogo iconOnly size="sm" />
                </div>
                <div>
                  <h4 className="font-[Syne] font-extrabold text-sm text-white leading-tight">
                    Add Instant Store App
                  </h4>
                  <p className="text-xs text-indigo-200 mt-0.5 font-medium leading-snug">
                    Install to home screen for 1-tap store management and fast order alerts.
                  </p>
                </div>
              </div>
              <button 
                onClick={handleDismiss} 
                className="text-indigo-300 hover:text-white p-1 transition-colors"
                title="Dismiss"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleInstallClick}
                className="flex-1 h-9 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-[Plus_Jakarta_Sans] font-bold text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
              >
                <Download size={14} /> Add to Home Screen
              </button>
              <button
                onClick={handleDismiss}
                className="px-3 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-indigo-200 text-xs font-semibold transition-colors"
              >
                Later
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* iOS Safari Step-by-Step Instructions Modal */}
      <AnimatePresence>
        {showIOSGuide && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowIOSGuide(false)}
              className="fixed inset-0 bg-black/60 z-[1000] backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md bg-white rounded-xl p-6 shadow-2xl z-[1010] text-[#0F172A] border border-[#E8E6E1]"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Smartphone size={20} className="text-[#1E1B4B]" />
                  <h3 className="font-[Syne] font-extrabold text-base">Install Instant Store</h3>
                </div>
                <button onClick={() => setShowIOSGuide(false)} className="text-[#94A3B8] hover:text-[#0F172A]">
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-[#64748b] mb-5 leading-relaxed">
                Follow these simple steps in your Safari / Chrome browser to install the Merchant Dashboard directly to your home screen:
              </p>

              <div className="space-y-3.5 mb-6">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#FDFBF7] border border-[#E8E6E1]">
                  <div className="w-8 h-8 rounded-lg bg-[#1E1B4B]/10 text-[#1E1B4B] flex items-center justify-center shrink-0 font-bold text-xs">
                    1
                  </div>
                  <p className="text-xs text-[#0F172A] font-medium">
                    Tap the <span className="font-bold inline-flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]"><Share size={12} /> Share</span> button in the bottom browser bar.
                  </p>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#FDFBF7] border border-[#E8E6E1]">
                  <div className="w-8 h-8 rounded-lg bg-[#1E1B4B]/10 text-[#1E1B4B] flex items-center justify-center shrink-0 font-bold text-xs">
                    2
                  </div>
                  <p className="text-xs text-[#0F172A] font-medium">
                    Scroll down and select <span className="font-bold inline-flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]"><PlusSquare size={12} /> Add to Home Screen</span>.
                  </p>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#FDFBF7] border border-[#E8E6E1]">
                  <div className="w-8 h-8 rounded-lg bg-[#1E1B4B]/10 text-[#1E1B4B] flex items-center justify-center shrink-0 font-bold text-xs">
                    3
                  </div>
                  <p className="text-xs text-[#0F172A] font-medium">
                    Tap <span className="font-bold text-[#059669]">Add</span> in the top right corner. You are all set!
                  </p>
                </div>
              </div>

              <button
                onClick={handleDismiss}
                className="w-full h-11 rounded-lg bg-[#1E1B4B] text-white font-[Plus_Jakarta_Sans] font-bold text-xs uppercase tracking-wider shadow-md active:scale-95 transition-all"
              >
                Got It, Thanks!
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default PwaInstallPrompt;
