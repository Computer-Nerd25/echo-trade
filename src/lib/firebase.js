/**
 * Firebase config. Add to .env to enable the leaderboard:
 * VITE_FIREBASE_API_KEY=...
 * VITE_FIREBASE_AUTH_DOMAIN=...
 * VITE_FIREBASE_PROJECT_ID=...
 * VITE_FIREBASE_STORAGE_BUCKET=...
 * VITE_FIREBASE_MESSAGING_SENDER_ID=...
 * VITE_FIREBASE_APP_ID=...
 */
let db = null;

export function isFirebaseEnabled() {
  return !!(import.meta.env.VITE_FIREBASE_API_KEY?.trim() && import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim());
}

export async function getFirebaseDb() {
  if (db) return db;
  if (!isFirebaseEnabled()) return null;
  try {
    const { initializeApp } = await import('firebase/app');
    const { getFirestore } = await import('firebase/firestore');
    const app = initializeApp({
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY.trim(),
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID.trim(),
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    });
    db = getFirestore(app);
    return db;
  } catch {
    return null;
  }
}
