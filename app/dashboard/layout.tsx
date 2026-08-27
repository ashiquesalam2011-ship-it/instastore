'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Store, LayoutDashboard, ShoppingBag, Package, ClipboardList,
  Palette, CreditCard, Settings, LogOut, Menu, X, ChevronDown, ShieldAlert
} from 'lucide-react';
import { BrandLogo } from '@/app/components/BrandLogo';
import { PwaInstallPrompt } from '@/app/components/PwaInstallPrompt';

const sidebarItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/store', label: 'My Store', icon: Store },
  { href: '/dashboard/products', label: 'Products', icon: Package },
  { href: '/dashboard/orders', label: 'Orders', icon: ClipboardList },
  { href: '/dashboard/design', label: 'Store Design', icon: Palette },
  { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

const ADMIN_EMAILS = ['support@instant-store.in', 'ashiquesalam2011@gmail.com', 'ashiqueesalam2011@gmail.com', 'ashiqesalam2011@gmail.com'];
const ADMIN_PHONES = ['+917002386345', '7002386345'];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, userData, userStores, switchStore, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isAdmin = (user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase())) || 
                  (userData?.phone && ADMIN_PHONES.includes(userData.phone));

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [sidebarOpen]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]">
        <div className="w-10 h-10 border-2 border-[var(--border-color)] border-t-[var(--accent-indigo)] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const menuItems = [...sidebarItems];
  if (isAdmin) {
    menuItems.push({ href: '/dashboard/admin', label: 'Admin', icon: ShieldAlert });
  }

  const currentStore = userStores.find(s => s.id === userData?.storeId) || userStores[0];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--fg-primary)] flex relative overflow-hidden">
      {/* ── Sidebar (Desktop) ── */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-72 bg-white border-r border-[var(--border-color)] flex-col z-40 shadow-sm">
        {/* Logo */}
        <div className="p-6 pb-5">
          <Link href="/" className="inline-block hover:opacity-90 transition-opacity">
            <BrandLogo size="md" />
          </Link>
        </div>

        {/* Store Selector (Switch between Glowwear, etc.) */}
        {userStores.length > 0 && (
          <div className="px-5 mb-5">
            <div className="p-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-[var(--fg-muted)]">Active Store</span>
                <span className="w-2 h-2 rounded-full bg-[#059669] animate-pulse" />
              </div>
              {userStores.length > 1 ? (
                <select
                  value={userData?.storeId || currentStore?.id || ''}
                  onChange={(e) => switchStore(e.target.value)}
                  className="w-full bg-white border border-[var(--border-color)] rounded-md px-2.5 py-1.5 text-xs font-bold text-[#0F172A] focus:outline-none focus:border-[#1E1B4B] cursor-pointer"
                >
                  {userStores.map(st => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.slug})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="font-extrabold text-xs text-[#0F172A] truncate">
                  {currentStore?.name} <span className="text-[10px] text-[#64748b]">({currentStore?.slug})</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Nav Links */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto no-scrollbar">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-link flex items-center gap-4 px-5 py-3.5 rounded-lg text-sm font-bold transition-all duration-300 min-h-[44px] ${
                  isActive 
                  ? 'active bg-[var(--accent-indigo-light)] text-[var(--accent-indigo)] font-semibold' 
                  : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)] hover:bg-[var(--bg-surface)]'
                }`}
              >
                <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-[var(--accent-indigo)]' : 'text-[var(--fg-muted)]'} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-6 border-t border-[var(--border-color)]">
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[#1E1B4B]/30 transition-all group min-h-[44px]"
            >
              <div className="w-9 h-9 rounded-lg bg-[var(--accent-indigo)] text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-sm group-hover:scale-95 transition-transform">
                {user.displayName?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="text-xs font-bold truncate leading-tight text-[var(--fg-primary)]">{user.displayName || 'User'}</p>
                <p className="text-[9px] font-extrabold uppercase tracking-wider text-[var(--accent-emerald)] mt-0.5">
                  {userData?.trialExpiresAt && (new Date(userData.trialExpiresAt.toDate?.() || userData.trialExpiresAt).getTime() > Date.now())
                    ? `✨ Trial (${Math.max(1, Math.ceil((new Date(userData.trialExpiresAt.toDate?.() || userData.trialExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))}d left)`
                    : (userData?.plan || 'Starter')}
                </p>
              </div>
              <ChevronDown size={14} className={`text-[var(--fg-muted)] shrink-0 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute bottom-full left-0 right-0 mb-3 bg-white border border-[var(--border-color)] rounded-lg overflow-hidden shadow-md"
                >
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-5 py-4 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors text-left min-h-[44px]"
                  >
                    <LogOut size={16} />
                    Sign Out Account
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white/90 backdrop-blur-md border-b border-[var(--border-color)] flex items-center justify-between px-6 z-[90] shadow-sm">
        <Link href="/" className="flex items-center min-h-[44px]">
          <BrandLogo size="sm" />
        </Link>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="w-11 h-11 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center border border-[var(--border-color)] min-h-[44px]">
          {sidebarOpen ? <X size={18} className="text-[var(--accent-indigo)]" /> : <Menu size={18} className="text-[var(--fg-secondary)]" />}
        </button>
      </div>

      {/* ── Mobile Sidebar Overlay ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm z-[100]" 
              onClick={() => setSidebarOpen(false)} 
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="md:hidden fixed left-0 top-0 bottom-0 w-[85%] bg-white z-[101] flex flex-col border-r border-[var(--border-color)] shadow-lg"
            >
              <div className="p-6 pb-6 flex items-center justify-between">
                <Link href="/" className="flex items-center min-h-[44px]">
                  <BrandLogo size="md" />
                </Link>
                <button onClick={() => setSidebarOpen(false)} className="text-[var(--fg-muted)] hover:text-[var(--fg-primary)] min-h-[44px] min-w-[44px] flex items-center justify-center">
                  <X size={20} />
                </button>
              </div>
              <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto no-scrollbar">
                {menuItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`sidebar-link flex items-center gap-4 px-5 py-3.5 rounded-lg text-sm font-bold transition-all min-h-[44px] ${
                        isActive 
                        ? 'active bg-[var(--accent-indigo-light)] text-[var(--accent-indigo)] font-semibold' 
                        : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)] hover:bg-[var(--bg-surface)]'
                      }`}
                    >
                      <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-[var(--accent-indigo)]' : 'text-[var(--fg-muted)]'} />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="p-6 border-t border-[var(--border-color)]">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-3 p-4 rounded-lg bg-red-50 text-red-600 font-bold text-xs uppercase tracking-wider transition-colors border border-red-100 min-h-[44px]"
                >
                  <LogOut size={16} />
                  Logout Account
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Main Content ── */}
      <main className="flex-1 md:ml-72 min-h-screen pt-16 md:pt-0 relative z-10">
        <div className="p-6 sm:p-10 lg:p-14 max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* PWA Home Screen Prompt */}
      <PwaInstallPrompt />
    </div>
  );
}
