// Admin backend on Firebase: email/password sign-in (no sign-up from the site) and Firestore writes.
// This module is loaded only by the /admin page, so the Firebase SDK stays out of the public pages.
import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { addDoc, collection, deleteDoc, doc, getDocs, getFirestore, updateDoc, writeBatch } from 'firebase/firestore'
import { firebaseConfig } from './firebaseConfig'
import type { Ad, Product } from './catalog'

export type AdminKind = 'ads' | 'products'

function app() {
  return getApps().length ? getApp() : initializeApp(firebaseConfig)
}

const auth = () => getAuth(app())
const db = () => getFirestore(app())

export function watchAuth(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth(), cb)
}

export async function signIn(email: string, password: string) {
  await signInWithEmailAndPassword(auth(), email.trim(), password)
}

export async function signOutAdmin() {
  await signOut(auth())
}

/** Friendly text for the common Firebase Authentication errors. */
export function authErrorMessage(code: string): string | null {
  switch (code) {
    case 'auth/invalid-email':
      return 'invalid-email'
    case 'auth/missing-password':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
      return 'wrong-credentials'
    case 'auth/too-many-requests':
      return 'too-many'
    case 'auth/network-request-failed':
      return 'network'
    case 'auth/operation-not-allowed':
      return 'not-enabled'
    default:
      return null
  }
}

export async function loadAdminLists(): Promise<{ ads: Ad[]; products: Product[] }> {
  const [adsSnap, productsSnap] = await Promise.all([getDocs(collection(db(), 'ads')), getDocs(collection(db(), 'products'))])
  const ads = adsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Ad, 'id'>) }))
  const products = productsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }))
  return { ads, products }
}

export async function saveItem(kind: AdminKind, input: any): Promise<any> {
  const { id, ...data } = input
  if (id) {
    await updateDoc(doc(db(), kind, id), data)
    return { ...data, id }
  }
  const ref = await addDoc(collection(db(), kind), data)
  return { ...data, id: ref.id }
}

export async function deleteItem(kind: AdminKind, id: string) {
  await deleteDoc(doc(db(), kind, id))
}

/** Saves new order values in one go. */
export async function saveOrder(kind: AdminKind, entries: { id: string; order: number }[]) {
  const batch = writeBatch(db())
  for (const { id, order } of entries) batch.update(doc(db(), kind, id), { order })
  await batch.commit()
}
