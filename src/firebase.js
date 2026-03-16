// src/firebase.js
// ═══════════════════════════════════════════════════════════════
// INSTRUCCIONES: Reemplazá los valores de abajo con los que
// obtuviste en Firebase Console (Paso 1.2 de la guía)
// ═══════════════════════════════════════════════════════════════

import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, deleteDoc, onSnapshot, query, orderBy, where } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB11VtBIgL0FR2k9zMiZrkFerplFeTnqls",
  authDomain: "finca-miramar.firebaseapp.com",
  projectId: "finca-miramar",
  storageBucket: "finca-miramar.firebasestorage.app",
  messagingSenderId: "795444859836",
  appId: "1:795444859836:web:da5534201fbb809f72d1b9"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db, collection, doc, setDoc, getDoc, getDocs, deleteDoc, onSnapshot, query, orderBy, where };
