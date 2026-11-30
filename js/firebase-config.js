// Rellena esto con los datos de tu proyecto de Firebase (ver README.md, paso 2).
// Mientras esté vacío, la web funciona en "modo ensayo": todo en directo, pero solo
// entre pestañas de tu mismo navegador. Útil para practicar en casa.
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDzyOrF9ISG77IG2ABt2FTTfHtd_9fhsek",
  authDomain: "lehiaketa-5ee78.firebaseapp.com",
  databaseURL:
    "https://lehiaketa-5ee78-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "lehiaketa-5ee78",
  storageBucket: "lehiaketa-5ee78.firebasestorage.app",
  messagingSenderId: "846939112247",
  appId: "1:846939112247:web:6d9f58d3eb752bf66250b2",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
