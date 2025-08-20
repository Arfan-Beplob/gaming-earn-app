
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";
import { getMessaging } from "firebase/messaging";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "task-achiever-l765x",
  "appId": "1:462297691842:web:ea272175306c90abbfed5b",
  "storageBucket": "task-achiever-l765x.appspot.com",
  "apiKey": "AIzaSyB_Bckgj6Y9OBQcngsLpKqsig8qt1HAMgI",
  "authDomain": "task-achiever-l765x.firebaseapp.com",
  "messagingSenderId": "462297691842"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);

// Initialize Firebase Cloud Messaging and get a reference to the service
export const messaging = (typeof window !== 'undefined') ? getMessaging(app) : null;
