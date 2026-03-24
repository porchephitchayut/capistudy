// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD3r3w8TI9LkQDV_uyPZAhKU5o2edMVIMU",
  authDomain: "capistudy-e094c.firebaseapp.com",
  projectId: "capistudy-e094c",
  storageBucket: "capistudy-e094c.firebasestorage.app",
  messagingSenderId: "387449834101",
  appId: "1:387449834101:web:05d87e362cb15cdc9e863c",
  measurementId: "G-JVSGBV14WC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app); // ต้องมีคำว่า export
export const db = getFirestore(app); // ต้องมีคำว่า export