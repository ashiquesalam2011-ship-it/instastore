import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Signup — Instant Store',
  description: 'Sign up for Instant Store and launch your online store in less than 60 seconds. Direct WhatsApp ordering and UPI payments.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
