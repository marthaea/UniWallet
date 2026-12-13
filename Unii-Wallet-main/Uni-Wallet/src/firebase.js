import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";

// Firebase web config. These keys are meant to be public; access is
// controlled by Firebase Authentication and Firestore security rules.
const firebaseConfig = {
  apiKey: "AIzaSyDwoA6PBvNIJUEhtim_hyTWB-PMn65paVY",
  authDomain: "unii-wallet.firebaseapp.com",
  projectId: "unii-wallet",
  storageBucket: "unii-wallet.firebasestorage.app",
  messagingSenderId: "986713616215",
  appId: "1:986713616215:web:f1bcbd95c29a0bd9d45812",
  measurementId: "G-3LQHZGBB4M",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// Starts Google Analytics page tracking for the app.
getAnalytics(app);

export { db, auth, provider, doc, setDoc };
