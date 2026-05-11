'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Store, LayoutDashboard, ShoppingBag, Package, ClipboardList,
  Palette, CreditCard, Settings, LogOut, Menu, X, ChevronDown, ShieldAlert
} from 'lucide-react';

const sidebarItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/store', label: 'My Store', icon: Store },
  { href: '/dashboard/products', label: 'Products', icon: Package },
  { href: '/dashboard/orders', label: 'Orders', icon: ClipboardList },
  { href: '/dashboard/design', label: 'Store Design', icon: Palette },
  { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

const ADMIN_EMAILS = ['ashiquesalam2011@gmail.com', 'ashiqueesalam2011@gmail.com', 'ashiqesalam2011@gmail.com'];
const ADMIN_PHONES = ['+917002386345', '7002386345'];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, userData, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase()) || 
                  userData?.phone && ADMIN_PHONES.includes(userData.phone);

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
      <div className="min-h-screen bg-[#0d0404] flex items-center justify-center">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-crimson-500/20 border-t-[#dc143c] rounded-full animate-spin" />
          <div className="absolute inset-0 blur-xl bg-crimson-500/10 animate-pulse rounded-full" />
        </div>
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

  return (
    <div className="min-h-screen bg-[#0d0404] text-[#f5f5dc] flex relative overflow-hidden">
      {/* Background Effect */}
      <div className="bg-mesh opacity-60" />

      {/* ── Sidebar (Desktop) ── */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-72 bg-[#1a0505]/60 backdrop-blur-3xl border-r border-white/5 flex-col z-40">
        {/* Logo */}
        <div className="p-8 pb-12">
          <Link href="/" className="flex items-center gap-3 group">
            <Image 
              src="/instantstore logo.png" 
              alt="Instant Store Logo" 
              width={44} 
              height={44} 
              className="rounded-[14px] shadow-lg shadow-crimson-900/20 group-hover:rotate-6 transition-transform duration-500"
            />
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight leading-none text-white">Instant Store</span>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#dc143c] mt-1.5">Commerce Elite</span>
            </div>
          </Link>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto no-scrollbar">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-bold transition-all duration-300 ${
                pathname === item.href 
                ? 'bg-gradient-to-r from-[#dc143c]/20 to-transparent text-white border-l-2 border-[#dc143c]' 
                : 'text-[#a8908a] hover:text-[#f5f5dc] hover:bg-white/5'
              }`}
            >
              <item.icon size={20} strokeWidth={pathname === item.href ? 2.5 : 2} className={pathname === item.href ? 'text-[#dc143c]' : ''} />
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User Profile */}
        <div className="p-6">
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-crimson-500/30 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#dc143c] to-[#a00020] flex items-center justify-center text-sm font-black shrink-0 shadow-lg shadow-crimson-900/20 group-hover:scale-105 transition-transform">
                {user.displayName?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-bold truncate leading-tight text-white">{user.displayName || 'User'}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#dc143c] mt-1">{userData?.plan || 'Starter'}</p>
              </div>
              <ChevronDown size={14} className={`text-zinc-500 shrink-0 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
            </button>
            {profileOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-3 bg-[#1a0505] border border-[#dc143c]/20 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-300">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-6 py-5 text-sm font-bold text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut size={18} />
                  Sign Out Account
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-[#0d0404]/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 z-[90]">
          <Link href="/" className="flex items-center gap-3">
             <Image 
                src="/instantstore logo.png" 
                alt="Instant Store Logo" 
                width={32} 
                height={32} 
                className="rounded-lg shadow-lg shadow-crimson-900/20"
             />
             <span className="text-lg font-black tracking-tight text-white">Instant Store</span>
          </Link>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5">
          {sidebarOpen ? <X size={20} className="text-[#dc143c]" /> : <Menu size={20} className="text-[#f5f5dc]" />}
        </button>
      </div>

      {/* ── Mobile Sidebar Overlay ── */}
      {sidebarOpen && (
        <>
          <div className="md:hidden fixed inset-0 bg-black/90 backdrop-blur-sm z-[100]" onClick={() => setSidebarOpen(false)} />
          <aside className="md:hidden fixed left-0 top-0 bottom-0 w-[85%] bg-[#0d0404] z-[101] flex flex-col animate-in slide-in-from-left duration-500 border-r border-[#dc143c]/10">
            <div className="p-8 pb-10 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-3">
                <Image 
                  src="/instantstore logo.png" 
                  alt="Instant Store Logo" 
                  width={36} 
                  height={36} 
                  className="rounded-xl shadow-lg shadow-crimson-900/20"
                />
                <span className="text-xl font-black tracking-tight text-white">Instant Store</span>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="text-[#a8908a]">
                <X size={22} />
              </button>
            </div>
            <nav className="flex-1 px-4 space-y-2 overflow-y-auto no-scrollbar">
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-4 px-6 py-5 rounded-2xl text-base font-bold transition-all ${
                    pathname === item.href 
                    ? 'bg-[#dc143c]/10 text-white border-l-4 border-[#dc143c]' 
                    : 'text-[#a8908a]'
                  }`}
                >
                  <item.icon size={22} strokeWidth={pathname === item.href ? 2.5 : 2} className={pathname === item.href ? 'text-[#dc143c]' : ''} />
                  {item.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  href="/dashboard/admin"
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-4 px-6 py-5 rounded-2xl text-base font-bold transition-all ${
                    pathname === '/dashboard/admin' 
                    ? 'bg-[#dc143c]/10 text-white border-l-4 border-[#dc143c]' 
                    : 'text-[#a8908a]'
                  }`}
                >
                  <ShieldAlert size={22} strokeWidth={pathname === '/dashboard/admin' ? 2.5 : 2} className={pathname === '/dashboard/admin' ? 'text-[#dc143c]' : ''} />
                  Admin Panel
                </Link>
              )}
            </nav>
            <div className="p-6">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-3 p-5 rounded-2xl bg-red-500/10 text-red-400 font-bold text-sm transition-colors border border-red-500/20"
              >
                <LogOut size={20} />
                Logout Account
              </button>
            </div>
          </aside>
        </>
      )}

      {/* ── Main Content ── */}
      <main className="flex-1 md:ml-72 min-h-screen pt-16 md:pt-0 relative z-10">
        <div className="p-6 sm:p-10 lg:p-14 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
