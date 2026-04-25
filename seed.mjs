import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDa8-5p5ZyxZUQ1R303KixjLmnDiFAA-1Y",
  authDomain: "myxd-26265.firebaseapp.com",
  projectId: "myxd-26265",
  appId: "1:202016124459:web:19d6308e200f8d4aa4046e"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function checkAndSeed() {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, "admin@ntrzacatecas.com", "administrador");
    const uid = userCredential.user.uid;
    console.log("Logged in as admin, UID:", uid);

    const userDocRef = doc(db, "users", uid);
    await setDoc(userDocRef, {
      email: "admin@ntrzacatecas.com",
      role: "admin",
      status: "approved",
      createdAt: Date.now()
    }, { merge: true });
    console.log("Usuario administrador creado/actualizado en la base de datos.");

  } catch (error) {
    console.error("Error al acceder a Firestore:", error.message);
  }
  process.exit();
}

checkAndSeed();
