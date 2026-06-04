import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut,
  User as FirebaseUser
} from "firebase/auth";

// Secure fallback configuration for container local/preview hosting
const fallbackConfig = {
  apiKey: "AIzaSyFakeKey-ForLocalSandboxTestingOnly88",
  authDomain: "skillsphere-gcp-ai.firebaseapp.com",
  projectId: "skillsphere-gcp-ai",
  storageBucket: "skillsphere-gcp-ai.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef123456"
};

let firebaseConfig = fallbackConfig;

// Attempt parsing dynamic GCP FIREBASE_CONFIG key
try {
  // Try reading from Vite environment variable
  const envConfig = import.meta.env.VITE_FIREBASE_CONFIG;
  if (envConfig) {
    firebaseConfig = JSON.parse(envConfig);
    console.log("[Firebase] Successfully loaded production configuration parameters.");
  } else {
    console.warn("[Firebase] VITE_FIREBASE_CONFIG not detected. Operating with safe sandbox parameters.");
  }
} catch (err) {
  console.error("[Firebase] Config parsing exception. Defaulting safely.", err);
}

// Lazy safe-instantiate Firebase application
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const firebaseAuth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

export { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut
};
export type { FirebaseUser };
