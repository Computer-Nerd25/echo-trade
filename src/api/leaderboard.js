import {
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { getFirebaseDb, isFirebaseEnabled } from '../lib/firebase';

const LEADERBOARD_COLLECTION = 'leaderboard';
const STORAGE_KEY = 'echotrade_displayName';

export function getDisplayName() {
  try {
    return localStorage.getItem(STORAGE_KEY) || 'Trader';
  } catch {
    return 'Trader';
  }
}

export function setDisplayName(name) {
  try {
    localStorage.setItem(STORAGE_KEY, (name || 'Trader').trim().slice(0, 32));
  } catch {}
}

export async function submitToLeaderboard(userId, displayName, totalEquity) {
  const firebaseDb = await getFirebaseDb();
  if (!firebaseDb) return;
  try {
    const id = userId || `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    await setDoc(doc(firebaseDb, LEADERBOARD_COLLECTION, id), {
      displayName: (displayName || 'Trader').trim().slice(0, 32),
      totalEquity: Math.round(totalEquity * 100) / 100,
      updatedAt: serverTimestamp(),
    });
  } catch (e) {
    console.warn('Leaderboard submit failed:', e?.message);
  }
}

export async function fetchLeaderboard(limitCount = 20) {
  const firebaseDb = await getFirebaseDb();
  if (!firebaseDb || !isFirebaseEnabled()) return null;
  try {
    const q = query(
      collection(firebaseDb, LEADERBOARD_COLLECTION),
      orderBy('totalEquity', 'desc'),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn('Leaderboard fetch failed:', e?.message);
    return null;
  }
}
