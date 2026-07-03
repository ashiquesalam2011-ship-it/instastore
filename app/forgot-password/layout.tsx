import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Reset Password — Instant Store',
  description: 'Reset your Instant Store account password.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
