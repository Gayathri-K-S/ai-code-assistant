import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDugd6nAUxS1QNaxCvX4n9SOasJyzXQcF8",
  authDomain: "ai-commentgenerator.firebaseapp.com",
  projectId: "ai-commentgenerator",
  storageBucket: "ai-commentgenerator.appspot.com",
  messagingSenderId: "838187457963",
  appId: "1:838187457963:web:dca92f1de4949f8ad186ee"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { db, storage, auth };
