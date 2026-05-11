'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import {
  Store, LayoutDashboard, ShoppingBag, Package, ClipboardList,
  Palette, CreditCard, Settings, LogOut, Menu, X, ChevronDown, ShieldAlert, Rocket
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

const ADMIN_EMAIL = 'ashiquesalam2011@gmail.com';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, userData, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050510] flex items-center justify-center">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
          <div className="absolute inset-0 blur-xl bg-violet-500/10 animate-pulse rounded-full" />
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
  if (userData?.email === ADMIN_EMAIL) {
    menuItems.push({ href: '/dashboard/admin', label: 'Admin', icon: ShieldAlert });
  }

  return (
    <div className="min-h-screen bg-[#050510] text-white flex relative overflow-hidden">
      {/* Background Effect */}
      <div className="bg-mesh opacity-50" />

      {/* ── Sidebar (Desktop) ── */}
      <aside className="sidebar-desktop fixed left-0 top-0 bottom-0 w-72 bg-[#08081a]/40 backdrop-blur-3xl border-r border-white/5 flex flex-col z-40">
        {/* Logo */}
        <div className="p-8 pb-10">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-110 transition-transform">
              <Rocket size={20} className="text-white" />
            </div>
            <span className="text-xl font-black tracking-tight">Instant Store</span>
          </Link>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto no-scrollbar">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 ${
                pathname === item.href 
                ? 'bg-white/10 text-white shadow-xl shadow-black/20' 
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
              }`}
            >
              <item.icon size={20} strokeWidth={pathname === item.href ? 2.5 : 2} />
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User Profile */}
        <div className="p-6">
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-sm font-black shrink-0 shadow-lg shadow-violet-500/10 group-hover:scale-105 transition-transform">
                {user.displayName?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-bold truncate leading-tight">{user.displayName || 'User'}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mt-1">{userData?.plan || 'Starter'}</p>
              </div>
              <ChevronDown size={14} className={`text-zinc-500 shrink-0 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
            </button>
            {profileOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-3 bg-[#121225] border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-300">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-5 py-4 text-sm font-bold text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut size={18} />
                  Sign Out Account
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ── Mobile Header ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-[#08081a]/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 z-50">
          <Link href="/" className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Rocket size={16} className="text-white" />
             </div>
             <span className="text-base font-black tracking-tight">Instant Store</span>
          </Link>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* ── Mobile Sidebar Overlay ── */}
      {sidebarOpen && (
        <>
          <div className="md:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-40" onClick={() => setSidebarOpen(false)} />
          <aside className="md:hidden fixed left-0 top-0 bottom-0 w-80 bg-[#08081a] z-50 flex flex-col animate-in slide-in-from-left duration-500">
            <div className="p-8 pb-10 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                   <Rocket size={20} className="text-white" />
                </div>
                <span className="text-xl font-black tracking-tight">Instant Store</span>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="text-zinc-500">
                <X size={20} />
              </button>
            </div>
            <nav className="flex-1 px-4 space-y-1 overflow-y-auto no-scrollbar">
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-4 rounded-2xl text-sm font-bold transition-all ${
                    pathname === item.href 
                    ? 'bg-white/10 text-white' 
                    : 'text-zinc-500'
                  }`}
                >
                  <item.icon size={20} strokeWidth={pathname === item.href ? 2.5 : 2} />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="p-6">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-3 p-5 rounded-2xl bg-red-500/10 text-red-400 font-bold text-sm transition-colors"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </aside>
        </>
      )}

      {/* ── Main Content ── */}
      <main className="flex-1 md:ml-72 min-h-screen pt-16 md:pt-0 relative z-10">
        <div className="p-6 sm:p-8 lg:p-12 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
