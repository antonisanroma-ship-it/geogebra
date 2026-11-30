import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, onAuthStateChanged, signOut }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, query, where, serverTimestamp, increment }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBNjDVe9TEGWYhS4pDLRDrNgaqzF4NThmE",
  authDomain: "geogebra-mates.firebaseapp.com",
  projectId: "geogebra-mates",
  storageBucket: "geogebra-mates.firebasestorage.app",
  messagingSenderId: "571932214150",
  appId: "1:571932214150:web:13eaba7774b6fe6ea32207"
};

export const ADMIN_EMAIL = "antoni.sanroma@institutmatadepera.cat";
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const provider = new GoogleAuthProvider();
export { signInWithPopup, signInWithRedirect, onAuthStateChanged, signOut,
  doc, getDoc, setDoc, collection, getDocs, query, where, serverTimestamp, increment };
