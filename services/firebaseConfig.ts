
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from "firebase/auth";

// TODO: Replace with your actual Firebase config keys from the Firebase Console
// Go to: Project Settings -> General -> Your apps -> Web App
const firebaseConfig = {
  apiKey: "AIzaSy...", 
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:..."
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Configure Providers
export const googleProvider = new GoogleAuthProvider();
export const appleProvider = new OAuthProvider('apple.com');

// Optional: Add scopes if needed
googleProvider.addScope('profile');
googleProvider.addScope('email');
appleProvider.addScope('email');
appleProvider.addScope('name');
