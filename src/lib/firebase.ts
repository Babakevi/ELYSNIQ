import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";

// Read Firebase config from environment variables, falling back to the user's provided project configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBvJzq0HmbRPkgCkhyuKNfgoJx8iRV6jJM",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "gen-lang-client-0392467723.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "gen-lang-client-0392467723",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    "gen-lang-client-0392467723.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "888885715022",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:888885715022:web:d79cbae42e6e82071c231f",
};

// Check if we have at least a projectId and apiKey
const hasConfig = !!(firebaseConfig.projectId && firebaseConfig.apiKey);

let app;
let auth;
let db;

if (hasConfig) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    console.log("Firebase initialized successfully with project ID:", firebaseConfig.projectId);
  } catch (error) {
    console.error("Error initializing Firebase:", error);
  }
} else {
  console.warn(
    "Firebase configuration is missing! Please configure the following environment variables:\n" +
      "- VITE_FIREBASE_API_KEY\n" +
      "- VITE_FIREBASE_PROJECT_ID\n" +
      "- VITE_FIREBASE_AUTH_DOMAIN\n" +
      "Falling back to local simulation mode.",
  );
}

export { app, auth, db, hasConfig };

// Validate connection to Firestore as requested by firebase-integration skill guidelines
export async function testFirestoreConnection() {
  if (!db) return false;
  try {
    await getDocFromServer(doc(db, "test", "connection"));
    console.log("Firestore connection verified successfully.");
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.warn("Firestore connection check: Client is offline (operating in cache mode).");
    } else {
      console.warn("Firestore connection check info/warning:", error);
    }
    return false;
  }
}
