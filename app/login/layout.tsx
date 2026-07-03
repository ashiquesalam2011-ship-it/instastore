import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login — Instant Store',
  description: 'Log in to your Instant Store dashboard to manage your products, check orders, and customize your store.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
