import Link from 'next/link';
import { ArrowLeft, FileText, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '@/app/components/BrandLogo';

export const metadata = {
  title: 'Terms of Service — Instant Store',
  description: 'Terms of Service and merchant agreement for Instant Store.',
};

export default function TermsPage() {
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
        <div className="flex items-center gap-3 mb-3 text-[#1E1B4B]">
          <FileText size={22} />
          <span className="text-xs font-extrabold uppercase tracking-widest">Merchant Agreement</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">Terms of Service</h1>
        <p className="text-xs text-[#64748b] font-medium mb-8">Last updated: August 2026</p>

        <div className="prose prose-slate max-w-none space-y-8 text-sm leading-relaxed text-[#334155]">
          <section className="bg-white p-6 rounded-xl border border-[#E8E6E1] shadow-xs">
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">1. Agreement to Terms</h2>
            <p>
              By accessing or using Instant Store (accessible at <strong>instant-store.in</strong> and its merchant subdomains), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the service.
            </p>
          </section>

          <section className="bg-white p-6 rounded-xl border border-[#E8E6E1] shadow-xs">
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">2. Merchant Responsibilities & Products</h2>
            <p>
              Merchants are solely responsible for the authenticity, pricing, fulfillment, and delivery of products listed in their stores. Instant Store provides software infrastructure and does not take custody of merchant inventory or direct buyer funds.
            </p>
          </section>

          <section className="bg-white p-6 rounded-xl border border-[#E8E6E1] shadow-xs">
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">3. Payments & Zero Commission</h2>
            <p>
              Instant Store charges 0% transaction commission on orders placed via UPI or Cash on Delivery between buyers and sellers. Subscription fees for software hosting and features are billed as outlined in your selected billing tier.
            </p>
          </section>

          <section className="bg-white p-6 rounded-xl border border-[#E8E6E1] shadow-xs">
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">4. 14-Day Free Trial & Cancellation</h2>
            <p>
              Merchants may test the platform with a 14-day free trial. You may cancel your subscription at any time prior to the trial expiration without penalty.
            </p>
          </section>

          <section className="bg-white p-6 rounded-xl border border-[#E8E6E1] shadow-xs">
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">5. Contact Information</h2>
            <p>
              For legal inquiries or customer support, reach us at:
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
