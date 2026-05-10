import { db } from './firebase';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

export interface CouponData {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  expiresAt: Timestamp;
  usageCount: number;
  createdAt: Timestamp;
}

export async function createCoupon(data: Partial<CouponData>) {
  const couponRef = doc(collection(db, 'coupons'));
  const couponData = {
    ...data,
    id: couponRef.id,
    code: data.code?.toUpperCase(),
    usageCount: 0,
    createdAt: serverTimestamp(),
  };
  await setDoc(couponRef, couponData);
  return couponRef.id;
}

export async function getCoupons() {
  const snap = await getDocs(collection(db, 'coupons'));
  return snap.docs.map(doc => doc.data() as CouponData);
}

export async function deleteCoupon(id: string) {
  await deleteDoc(doc(db, 'coupons', id));
}

export async function validateCoupon(code: string) {
  const q = query(collection(db, 'coupons'), where('code', '==', code.toUpperCase()));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  
  const coupon = snap.docs[0].data() as CouponData;
  // Check expiration if needed
  return coupon;
}
