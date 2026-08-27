import { db } from './firebase';
import {
  collection,
  collectionGroup,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';

export interface CouponData {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  createdAt?: any;
}

export async function getAllStores() {
  const snap = await getDocs(collection(db, 'stores'));
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function deleteStore(storeId: string) {
  // 1. Delete associated products
  try {
    const prodsQuery = query(collection(db, 'products'), where('storeId', '==', storeId));
    const prodsSnap = await getDocs(prodsQuery);
    for (const pDoc of prodsSnap.docs) {
      await deleteDoc(doc(db, 'products', pDoc.id));
    }
  } catch (e) {
    console.warn("Product deletion for store failed:", e);
  }
  // 2. Delete store
  await deleteDoc(doc(db, 'stores', storeId));
}

export async function getPlatformRevenue() {
  const snap = await getDocs(collection(db, 'platform_payments'));
  const payments = snap.docs.map(doc => doc.data());
  return payments.reduce((acc, curr) => acc + (curr.amount || 0), 0);
}

export async function addPlatformPayment(data: any) {
  const paymentRef = doc(collection(db, 'platform_payments'));
  await setDoc(paymentRef, {
    ...data,
    id: paymentRef.id,
    createdAt: serverTimestamp(),
  });
}

export async function getAllOrders() {
  try {
    const snap = await getDocs(collectionGroup(db, 'orders'));
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.warn("Orders collectionGroup failed, using fallback:", err);
    // Fallback: Fetch from all stores (slower but safer)
    const stores = await getAllStores();
    const allOrders: any[] = [];
    await Promise.all(stores.map(async (store) => {
      const snap = await getDocs(collection(db, 'stores', store.id, 'orders'));
      snap.docs.forEach(d => allOrders.push({ id: d.id, ...d.data(), storeId: store.id }));
    }));
    return allOrders;
  }
}

export async function getAllProducts() {
  try {
    const snap = await getDocs(collectionGroup(db, 'products'));
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.warn("Products collectionGroup failed, using fallback:", err);
    // Fallback: Fetch from all stores
    const stores = await getAllStores();
    const allProducts: any[] = [];
    await Promise.all(stores.map(async (store) => {
      const snap = await getDocs(collection(db, 'stores', store.id, 'products'));
      snap.docs.forEach(d => allProducts.push({ id: d.id, ...d.data(), storeId: store.id }));
    }));
    return allProducts;
  }
}

export async function getCoupons() {
  const snap = await getDocs(collection(db, 'coupons'));
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as CouponData[];
}

export async function addCoupon(data: Partial<CouponData>) {
  const couponRef = doc(collection(db, 'coupons'));
  const couponData = {
    ...data,
    id: couponRef.id,
    createdAt: new Date(), // Local date for immediate UI update
  };
  await setDoc(couponRef, {
    ...couponData,
    createdAt: serverTimestamp(), // Server date for database consistency
  });
  return couponData as CouponData;
}

export async function deleteCoupon(id: string) {
  await deleteDoc(doc(db, 'coupons', id));
}

export async function updateCoupon(id: string, data: Partial<CouponData>) {
  const couponRef = doc(db, 'coupons', id);
  await setDoc(couponRef, data, { merge: true });
}

export async function getPlatformSettings() {
  const docRef = doc(db, 'platform_settings', 'global');
  const snap = await getDoc(docRef);
  if (!snap.exists()) {
    return { dashboardPreview: null };
  }
  return snap.data();
}

export async function updatePlatformSettings(data: any) {
  await setDoc(doc(db, 'platform_settings', 'global'), {
    ...data,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

export async function validateCoupon(code: string) {
  const q = query(collection(db, 'coupons'), where('code', '==', code.toUpperCase()));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return snap.docs[0].data() as CouponData;
}

export interface PartnerLogoData {
  id: string;
  logoUrl: string;
  name: string;
  createdAt?: any;
}

export async function getPartnerLogos() {
  const snap = await getDocs(collection(db, 'partner_logos'));
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PartnerLogoData[];
}

export async function addPartnerLogo(logoUrl: string, name: string) {
  const logoRef = doc(collection(db, 'partner_logos'));
  const logoData = {
    id: logoRef.id,
    logoUrl,
    name,
    createdAt: new Date(),
  };
  await setDoc(logoRef, {
    ...logoData,
    createdAt: serverTimestamp(),
  });
  return logoData as PartnerLogoData;
}

export async function deletePartnerLogo(id: string) {
  await deleteDoc(doc(db, 'partner_logos', id));
}
