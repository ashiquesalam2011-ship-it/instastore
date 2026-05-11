import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Instant Store — Create Your Online Store in 60 Seconds",
  description: "The easiest way for Instagram & WhatsApp sellers to create beautiful online stores and start selling instantly. No coding required.",
  keywords: "online store, instagram seller, whatsapp business, ecommerce, sell online",
  icons: {
    icon: "/instantstore logo.png",
    apple: "/instantstore logo.png",
  },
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
                background: '#1e1e3a',
                color: '#e2e8f0',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                padding: '12px 16px',
                fontSize: '0.9rem',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
