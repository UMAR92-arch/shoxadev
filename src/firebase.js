import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, onSnapshot, updateDoc, doc, serverTimestamp, query, orderBy } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBg5eEBncMfH2gsHrjlw_Yxng3__OExcNU",
  authDomain: "shoxadev-0001.firebaseapp.com",
  projectId: "shoxadev-0001",
  storageBucket: "shoxadev-0001.firebasestorage.app",
  messagingSenderId: "399152612816",
  appId: "1:399152612816:web:019a366ba460065c1f25d5",
  measurementId: "G-6GYP95WRQ2"
};

let db = null;
let FirebaseAPI = null;

try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    FirebaseAPI = {
        db, collection, addDoc, onSnapshot, updateDoc, doc, serverTimestamp, query, orderBy
    };
} catch(e) {
    console.error("Firebase ishga tushmadi. Config faylini to'g'irlang.", e);
}

export { FirebaseAPI, db };
