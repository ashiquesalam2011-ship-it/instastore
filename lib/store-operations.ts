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
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { uploadToCloudinary } from './cloudinary';

// ── Store Operations ──
export interface StoreData {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  logo: string;
  banner: string;
  whatsapp: string;
  email: string;
  address: string;
  upiId: string;
  primaryColor: string;
  secondaryColor: string;
  buttonColor: string;
  backgroundColor: string;
  fontFamily: string;
  showBanner: boolean;
  showWhatsappButton: boolean;
  enableCod?: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export async function createStore(ownerId: string, data: Partial<StoreData>) {
  const storeRef = doc(collection(db, 'stores'));
  await setDoc(storeRef, {
    ...data,
    id: storeRef.id,
    ownerId,
    primaryColor: '#3b82f6',
    secondaryColor: '#60a5fa',
    buttonColor: '#3b82f6',
    backgroundColor: '#050505',
    fontFamily: 'Inter',
    showBanner: true,
    showWhatsappButton: true,
    enableCod: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  // Update user doc with storeId
  await updateDoc(doc(db, 'users', ownerId), { storeId: storeRef.id });
  return storeRef.id;
}

export async function getStore(storeId: string) {
  const snap = await getDoc(doc(db, 'stores', storeId));
  return snap.exists() ? (snap.data() as StoreData) : null;
}

export async function getStoreBySlug(slug: string) {
  const q = query(collection(db, 'stores'), where('slug', '==', slug));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return snap.docs[0].data() as StoreData;
}

export async function updateStore(storeId: string, data: Partial<StoreData>) {
  await updateDoc(doc(db, 'stores', storeId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// ── Product Operations ──
export interface ProductData {
  id: string;
  storeId: string;
  name: string;
  price: number;
  discountPrice: number;
  description: string;
  images: string[];
  colors: string[];
  sizes: string[];
  stock: number;
  featured: boolean;
  createdAt: Timestamp;
}

export async function addProduct(storeId: string, data: Partial<ProductData>) {
  const prodRef = doc(collection(db, 'stores', storeId, 'products'));
  await setDoc(prodRef, {
    ...data,
    id: prodRef.id,
    storeId,
    createdAt: serverTimestamp(),
  });
  return prodRef.id;
}

export async function getProducts(storeId: string) {
  const q = query(
    collection(db, 'stores', storeId, 'products'),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as ProductData);
}

export async function updateProduct(storeId: string, productId: string, data: Partial<ProductData>) {
  await updateDoc(doc(db, 'stores', storeId, 'products', productId), data);
}

export async function deleteProduct(storeId: string, productId: string) {
  await deleteDoc(doc(db, 'stores', storeId, 'products', productId));
}

// ── Order Operations ──
export interface OrderData {
  id: string;
  storeId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  productId: string;
  productName: string;
  amount: number;
  paymentStatus: 'pending' | 'paid' | 'failed';
  paymentMethod?: 'upi' | 'cod' | string;
  items?: Array<{
    productId: string;
    productName: string;
    price: number;
    quantity: number;
    size?: string;
    color?: string;
    image?: string;
  }>;
  orderStatus: 'new' | 'processing' | 'shipped' | 'delivered';
  createdAt: Timestamp;
}

export async function createOrder(storeId: string, data: Partial<OrderData>) {
  const orderRef = doc(collection(db, 'stores', storeId, 'orders'));
  
  // Clean payload to prevent Firestore setDoc 'undefined' errors
  const cleanItems = (data.items || []).map(item => ({
    productId: item.productId || '',
    productName: item.productName || '',
    price: Number(item.price) || 0,
    quantity: Number(item.quantity) || 1,
    size: item.size || '',
    color: item.color || '',
    image: item.image || '',
  }));

  const orderPayload = {
    id: orderRef.id,
    storeId,
    customerName: data.customerName || '',
    customerPhone: data.customerPhone || '',
    customerAddress: data.customerAddress || '',
    productId: data.productId || '',
    productName: data.productName || '',
    amount: Number(data.amount) || 0,
    paymentStatus: data.paymentStatus || 'pending',
    paymentMethod: data.paymentMethod || 'upi',
    items: cleanItems,
    orderStatus: data.orderStatus || 'new',
    createdAt: serverTimestamp(),
  };

  await setDoc(orderRef, orderPayload);
  return orderRef.id;
}

export async function getOrders(storeId: string) {
  const q = query(
    collection(db, 'stores', storeId, 'orders'),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as OrderData);
}

// ── File Upload (Cloudinary) ──
export async function uploadFile(folder: string, file: File): Promise<string> {
  return uploadToCloudinary(file, folder);
}
