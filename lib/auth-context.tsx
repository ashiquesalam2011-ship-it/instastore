'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, getDocs, collection, query, where, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

export interface UserData {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  plan: 'none' | 'basic' | 'growth' | 'pro';
  storeId?: string;
  trialExpiresAt?: any;
  createdAt: any;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName: string, phone: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isInIframe = window.self !== window.top;
      
      if (!isInIframe) {
        sessionStorage.removeItem('demo_mode');
      } else {
        const searchParams = new URLSearchParams(window.location.search);
        if (searchParams.get('demo') === 'true') {
          sessionStorage.setItem('demo_mode', 'true');
        }
      }

      if (isInIframe && sessionStorage.getItem('demo_mode') === 'true') {
        setUser({
          uid: 'demo-user',
          email: 'demo@instant-store.in',
          displayName: 'Demo Seller',
        } as any);
        setUserData({
          uid: 'demo-user',
          email: 'demo@instant-store.in',
          fullName: 'Demo Seller',
          phone: '+91 70023 86345',
          plan: 'pro',
          storeId: 'vLpHtHCFM2Jh41S1J2Rd',
          createdAt: new Date(),
        });
        setLoading(false);
        return;
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);
          let uData: UserData | null = userDoc.exists() ? (userDoc.data() as UserData) : null;

          if (!uData) {
            const trialEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
            uData = {
              uid: user.uid,
              email: user.email || '',
              fullName: user.displayName || 'Merchant',
              phone: user.phoneNumber || '',
              plan: 'growth',
              trialExpiresAt: Timestamp.fromDate(trialEnd),
              createdAt: serverTimestamp(),
            };
            await setDoc(userDocRef, uData);
          }

          // Auto-link storeId if missing in user doc
          if (!uData.storeId) {
            const storesQuery = query(collection(db, 'stores'), where('ownerId', '==', user.uid));
            const storeSnap = await getDocs(storesQuery);
            if (!storeSnap.empty) {
              const foundStoreId = storeSnap.docs[0].id;
              uData.storeId = foundStoreId;
              await updateDoc(userDocRef, { storeId: foundStoreId });
            }
          }

          setUserData(uData);
        } catch (e) {
          console.error("Auth context user sync error:", e);
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('demo_mode');
    }
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email: string, password: string, fullName: string, phone: string) => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('demo_mode');
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: fullName });
    
    // 14-Day Free Trial Auto-Activation
    const trialEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      email,
      fullName,
      phone,
      plan: 'growth',
      trialExpiresAt: Timestamp.fromDate(trialEnd),
      createdAt: serverTimestamp(),
    });
  };

  const logout = async () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('demo_mode');
    }
    await signOut(auth);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const signInWithGoogle = async () => {
    const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    
    const userDoc = await getDoc(doc(db, 'users', cred.user.uid));
    if (!userDoc.exists()) {
      const trialEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        email: cred.user.email,
        fullName: cred.user.displayName || 'Google User',
        phone: cred.user.phoneNumber || '',
        plan: 'growth',
        trialExpiresAt: Timestamp.fromDate(trialEnd),
        createdAt: serverTimestamp(),
      });
    }
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, login, signup, logout, resetPassword, signInWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
