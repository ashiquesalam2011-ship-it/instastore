'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getStoreBySlug, getProducts, StoreData, ProductData } from '@/lib/store-operations';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import StorefrontClient from './StorefrontClient';
import { Loader2, Store, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function StorefrontPage() {
  const params = useParams();
  const rawSlug = (params?.slug as string) || '';
  const slug = decodeURIComponent(rawSlug).toLowerCase().trim();

  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState<StoreData | null>(null);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [ownerPlan, setOwnerPlan] = useState('none');

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    async function loadStorefront() {
      setLoading(true);
      try {
        let storeData = await getStoreBySlug(slug);
        if (!storeData && rawSlug !== slug) {
          storeData = await getStoreBySlug(rawSlug);
        }

        if (storeData) {
          setStore(storeData);
          if (typeof document !== 'undefined') {
            document.title = `${storeData.name} — Instant Store`;
          }
          const [productsData, userDoc] = await Promise.all([
            getProducts(storeData.id),
            getDoc(doc(db, 'users', storeData.ownerId)).catch(() => null),
          ]);
          setProducts(productsData || []);
          if (userDoc && userDoc.exists()) {
            setOwnerPlan(userDoc.data().plan || 'none');
          }
        }
      } catch (err) {
        console.error('Failed to load store:', err);
      } finally {
        setLoading(false);
      }
    }

    loadStorefront();
  }, [slug, rawSlug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-[#1E1B4B] flex items-center justify-center text-white mb-4 shadow-md animate-pulse">
          <Store size={24} />
        </div>
        <Loader2 className="w-6 h-6 animate-spin text-[#1E1B4B] mb-2" />
        <p className="text-xs font-bold uppercase tracking-widest text-[#94A3B8]">Loading Storefront...</p>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] text-[#0F172A] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#1E1B4B]/5 border border-[#E8E6E1] flex items-center justify-center text-[#1E1B4B] mb-6">
          <Store size={32} />
        </div>
        <h1 className="text-2xl font-extrabold mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>
          Store Not Found
        </h1>
        <p className="text-sm text-[#475569] max-w-sm mb-8 leading-relaxed font-medium">
          The store <span className="font-bold text-[#1E1B4B]">@{slug || rawSlug}</span> doesn&apos;t exist or is currently unpublished.
        </p>
        <Link 
          href="https://instant-store.in" 
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1E1B4B] text-white text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
        >
          <ArrowLeft size={16} /> Create Your Store
        </Link>
      </div>
    );
  }

  return (
    <StorefrontClient 
      store={store} 
      products={products} 
      ownerPlan={ownerPlan} 
    />
  );
}
