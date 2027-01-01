// Firebase web app settings. These values are public (they ship in the page); access is controlled by
// Firebase Authentication and the Firestore rules in firestore.rules.
// Copy them from Firebase console: Project settings -> General -> Your apps -> Web app -> SDK setup.
const env = import.meta.env

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: env.VITE_FIREBASE_APP_ID ?? '',
}

/** True when the site can talk to Firebase (project id, API key and app id are set). */
export const isFirebaseConfigured = !!(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId)

/**
 * Development without Firebase: the site runs in a local preview mode where ads and products are
 * kept in this browser's localStorage, so the feature can be tried before a Firebase project exists.
 * Production builds never use this mode.
 */
export const localMode = import.meta.env.DEV && !isFirebaseConfigured
