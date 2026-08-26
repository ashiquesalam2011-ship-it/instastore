import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Instant Store — Turn Social Traffic Into Instant UPI Sales",
  description: "Zero-commission storefronts for Instagram & WhatsApp sellers. Create your shoppable bio link and start accepting direct UPI payments in 60 seconds. No coding required.",
  keywords: "instagram store builder, whatsapp catalog creator, link in bio store, sell on instagram india, direct upi storefront, online store builder india",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#1E1B4B',
                color: '#E8E7F0',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                padding: '12px 16px',
                fontSize: '0.875rem',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
