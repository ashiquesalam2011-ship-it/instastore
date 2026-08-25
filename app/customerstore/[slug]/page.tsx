import { getStoreBySlug, getProducts } from '@/lib/store-operations';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import StorefrontClient from './StorefrontClient';
import { notFound } from 'next/navigation';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
  const resolvedParams = await Promise.resolve(params);
  const slug = resolvedParams.slug;
  const store = await getStoreBySlug(slug);
  
  if (!store) return { title: 'Store Not Found' };
  
  return {
    title: store.name,
    description: store.description || store.tagline || `${store.name} online shop`,
    openGraph: {
      title: store.name,
      description: store.description || store.tagline,
      images: store.banner || store.logo ? [store.banner || store.logo] : [],
    }
  };
}

export default async function StorefrontPage({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
  const resolvedParams = await Promise.resolve(params);
  const slug = resolvedParams.slug;
  
  const store = await getStoreBySlug(slug);
  if (!store) return notFound();
  
  const products = await getProducts(store.id);
  
  let ownerPlan = 'none';
  try {
    const userDoc = await getDoc(doc(db, 'users', store.ownerId));
    if (userDoc.exists()) {
      ownerPlan = userDoc.data().plan || 'none';
    }
  } catch (e) {
    console.error('Plan fetch error', e);
  }

  // Serialize timestamps for passing to client
  const serializedStore = {
    ...store,
    createdAt: store.createdAt ? (store.createdAt as any).toMillis?.() || Date.now() : null,
    updatedAt: store.updatedAt ? (store.updatedAt as any).toMillis?.() || Date.now() : null,
  } as any;

  const serializedProducts = products.map(p => ({
    ...p,
    createdAt: p.createdAt ? (p.createdAt as any).toMillis?.() || Date.now() : null,
  })) as any;

  // JSON-LD schemas
  const storeSchema = {
    '@context': 'https://schema.org',
    '@type': 'OnlineStore',
    '@id': `https://instant-store.in/customerstore/${slug}`,
    'name': store.name,
    'description': store.description || store.tagline || `${store.name} online shop`,
    'url': `https://instant-store.in/customerstore/${slug}`,
    ...(store.logo ? { 'logo': store.logo } : {}),
    ...(store.banner || store.logo ? { 'image': store.banner || store.logo } : {}),
    ...(store.whatsapp ? { 'telephone': store.whatsapp } : {}),
    ...(store.email ? { 'email': store.email } : {}),
    ...(store.address ? {
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': store.address,
      }
    } : {}),
  };

  const productsSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'itemListElement': products.map((product, idx) => ({
      '@type': 'ListItem',
      'position': idx + 1,
      'item': {
        '@type': 'Product',
        'name': product.name,
        'description': product.description || product.name,
        'image': product.images?.[0] || undefined,
        'offers': {
          '@type': 'Offer',
          'price': product.discountPrice || product.price,
          'priceCurrency': 'INR',
          'availability': product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
        }
      }
    }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }}
      />
      {products.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productsSchema) }}
        />
      )}
      <StorefrontClient 
        store={serializedStore} 
        products={serializedProducts} 
        ownerPlan={ownerPlan} 
      />
    </>
  );
}
