import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Instant Store — Turn Social Traffic Into Instant UPI Sales",
  description: "Zero-commission storefronts for Instagram & WhatsApp sellers. Create your shoppable bio link and start accepting direct UPI payments in 60 seconds. No coding required.",
  keywords: "instagram store builder, whatsapp catalog creator, link in bio store, sell on instagram india, direct upi storefront, online store builder india",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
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
