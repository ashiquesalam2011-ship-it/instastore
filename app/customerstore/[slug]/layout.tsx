import type { Metadata } from 'next';
import { getStoreBySlug } from '@/lib/store-operations';

interface Props {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const store = await getStoreBySlug(slug);
    if (!store) {
      return {
        title: 'Store Not Found — Instant Store',
        robots: { index: false, follow: false },
      };
    }
    return {
      title: `${store.name} — Online Catalog`,
      description: store.description || `Browse and order from ${store.name} online catalog. Fast delivery, secure payments, and direct WhatsApp ordering.`,
      alternates: {
        canonical: `https://${slug}.instant-store.in`,
      },
      openGraph: {
        title: `${store.name} — Online Catalog`,
        description: store.description || `Browse and order from ${store.name} online catalog.`,
        url: `https://${slug}.instant-store.in`,
        images: store.banner ? [{ url: store.banner }] : store.logo ? [{ url: store.logo }] : [],
        type: 'website',
      },
      robots: {
        index: true,
        follow: true,
      }
    };
  } catch (err) {
    console.error('Error generating dynamic metadata:', err);
    return {
      title: 'Storefront — Instant Store',
    };
  }
}

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
