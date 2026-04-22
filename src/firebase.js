// firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "YOUR_REAL_API_KEY",
  authDomain: "expense-18852.firebaseapp.com",
  projectId: "expense-18852",
  storageBucket: "expense-18852.appspot.com",
  messagingSenderId: "YOUR_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);

// Firestore (your existing database)
export const db = getFirestore(app);

// 🔐 NEW: Authentication (login/logout)
export const auth = getAuth(app);