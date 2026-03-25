import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCqUiUznLgTw-mZTN00tPCbfA1wPWiS3yU",
  authDomain: "habit-tracker-fe07f.firebaseapp.com",
  projectId: "habit-tracker-fe07f",
  storageBucket: "habit-tracker-fe07f.firebasestorage.app",
  messagingSenderId: "770050570224",
  appId: "1:770050570224:web:66f4398ec57701c1d3cf35"
};

const app = initializeApp(firebaseConfig);

// ✅ THIS IS THE MAIN FIX
export const db = getFirestore(app);