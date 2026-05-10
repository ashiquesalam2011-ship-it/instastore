'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { Users, Store, Mail, Calendar, ShieldCheck } from 'lucide-react';

interface StoreWithUser {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  ownerName?: string;
  ownerEmail?: string;
  ownerPhone?: string;
  plan?: string;
  createdAt?: any;
}

export default function AdminPage() {
  const { userData } = useAuth();
  const [stores, setStores] = useState<StoreWithUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Simple protection: only a specific email or role can see this
  // For now, I'll let the user see it if they are logged in, 
  // but you should restrict this to your email specifically.
  const isAdmin = userData?.email === 'ashiquesalam2011@gmail.com'; // Adjust this to your email

  useEffect(() => {
    const fetchData = async () => {
      if (!isAdmin) {
        setLoading(false);
        return;
      }

      try {
        const storesSnap = await getDocs(query(collection(db, 'stores'), orderBy('createdAt', 'desc')));
        const usersSnap = await getDocs(collection(db, 'users'));
        
        const usersMap = new Map();
        usersSnap.forEach(doc => {
          usersMap.set(doc.id, doc.data());
        });

        const combinedData = storesSnap.docs.map(doc => {
          const storeData = doc.data();
          const owner = usersMap.get(storeData.ownerId);
          return {
            ...storeData,
            ownerName: owner?.fullName || 'Unknown',
            ownerEmail: owner?.email || 'N/A',
            ownerPhone: owner?.phone || 'N/A',
            plan: owner?.plan || 'none',
          } as StoreWithUser;
        });

        setStores(combinedData);
      } catch (err) {
        console.error('Failed to fetch admin data', err);
      }
      setLoading(false);
    };

    fetchData();
  }, [isAdmin]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ShieldCheck size={48} className="text-red-500 mb-4" />
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-zinc-400 mt-2">Only administrators can view this page.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-zinc-400 text-sm mt-1">Overview of all stores and users on the platform</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="glass-card overflow-hidden">
          <div className="p-6 border-b border-white/5 bg-white/5">
            <h3 className="font-bold flex items-center gap-2">
              <Store size={18} className="text-indigo-400" />
              All Stores ({stores.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-zinc-400 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Store Details</th>
                  <th className="px-6 py-4 font-semibold">Owner Info</th>
                  <th className="px-6 py-4 font-semibold">Plan</th>
                  <th className="px-6 py-4 font-semibold">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stores.map((store) => (
                  <tr key={store.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold">{store.name}</div>
                      <div className="text-xs text-zinc-500">{store.slug}.instant-store.in</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Users size={14} className="text-zinc-500" />
                        <span className="text-sm font-medium">{store.ownerName}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Mail size={12} className="text-zinc-500" />
                        <span className="text-xs text-zinc-400">{store.ownerEmail}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                        store.plan === 'pro' ? 'bg-amber-500/20 text-amber-500' :
                        store.plan === 'growth' ? 'bg-emerald-500/20 text-emerald-500' :
                        'bg-zinc-500/20 text-zinc-500'
                      }`}>
                        {store.plan}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <Calendar size={12} />
                        {store.createdAt?.toDate ? store.createdAt.toDate().toLocaleDateString() : 'N/A'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
