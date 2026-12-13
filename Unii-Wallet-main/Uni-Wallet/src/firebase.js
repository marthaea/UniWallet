import { initializeApp } from "firebase/app";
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
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { db, auth, provider, doc, setDoc };
