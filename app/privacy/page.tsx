import Link from 'next/link';
import { ArrowLeft, Shield, Lock, FileText } from 'lucide-react';
import { BrandLogo } from '@/app/components/BrandLogo';

export const metadata = {
  title: 'Privacy Policy — Instant Store',
  description: 'Privacy Policy and data protection terms for Instant Store merchants and buyers.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary,#FDFBF7)] text-[var(--fg-primary,#0F172A)] font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Header */}
      <header className="border-b border-[#E8E6E1] bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <BrandLogo size="md" />
          </Link>
          <Link href="/" className="text-xs font-bold uppercase tracking-wider text-[#1E1B4B] hover:underline flex items-center gap-1.5">
            <ArrowLeft size={14} /> Back to Home
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-6 py-12 md:py-16">
        <div className="flex items-center gap-3 mb-3 text-[#059669]">
          <Shield size={22} />
          <span className="text-xs font-extrabold uppercase tracking-widest">Legal & Security</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">Privacy Policy</h1>
        <p className="text-xs text-[#64748b] font-medium mb-8">Last updated: August 2026</p>

        <div className="prose prose-slate max-w-none space-y-8 text-sm leading-relaxed text-[#334155]">
          <section className="bg-white p-6 rounded-xl border border-[#E8E6E1] shadow-xs">
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">1. Information We Collect</h2>
            <p>
              When you use Instant Store (accessible at <strong>instant-store.in</strong>), we collect information necessary to provide you with social commerce storefront services:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-xs">
              <li><strong>Account Information:</strong> Name, email address, phone number, and authentication credentials (including Google Sign-In data).</li>
              <li><strong>Store & Catalog Data:</strong> Store name, subdomain slug, product listings, pricing, and images.</li>
              <li><strong>Payment & Contact Details:</strong> Merchant UPI IDs and WhatsApp contact numbers to facilitate direct peer-to-peer customer orders.</li>
            </ul>
          </section>

          <section className="bg-white p-6 rounded-xl border border-[#E8E6E1] shadow-xs">
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">2. How We Use Your Information</h2>
            <p>
              We use the collected information exclusively to:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-xs">
              <li>Deploy and host your dedicated store subdomain on <code>instant-store.in</code>.</li>
              <li>Format and generate instant WhatsApp checkout messages and direct UPI payment intents.</li>
              <li>Process platform billing subscriptions via secure PCI-DSS compliant payment gateways (Razorpay).</li>
              <li>Send administrative notices, platform updates, and security alerts.</li>
            </ul>
          </section>

          <section className="bg-white p-6 rounded-xl border border-[#E8E6E1] shadow-xs">
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">3. Data Sharing & Security</h2>
            <p>
              Instant Store does not sell, rent, or trade your personal information. We only share data with trusted infrastructure providers (such as Google Cloud / Firebase for database security and Razorpay for payment processing).
            </p>
          </section>

          <section className="bg-white p-6 rounded-xl border border-[#E8E6E1] shadow-xs">
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">4. Contact Us</h2>
            <p>
              If you have any questions or data requests regarding this Privacy Policy, please contact our privacy team at:
            </p>
            <p className="mt-2 font-bold text-[#1E1B4B]">
              Email: <a href="mailto:support@instant-store.in" className="underline">support@instant-store.in</a>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
