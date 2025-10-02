import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyA6KphzEqsaU8R4i7cI-3rvAyYtOLcbsMw",
  authDomain: "atik-israk.firebaseapp.com",
  projectId: "atik-israk",
  storageBucket: "atik-israk.firebasestorage.app",
  messagingSenderId: "724166316249",
  appId: "1:724166316249:web:cb1a1d35d3807c545daec8"
};

let app, auth, db, storage;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
} catch (error) {
  console.error("Firebase initialization failed:", error);
}

export { app, auth, db, storage, firebaseConfig };

const provider = new GoogleAuthProvider();

export const signInWithGoogle = () => {
  return signInWithPopup(auth, provider);
};

export const authenticate = () => {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        resolve(user.uid);
      } else {
        resolve(null);
      }
    });
  });
};