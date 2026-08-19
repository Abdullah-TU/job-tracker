// Paste the config object from your Firebase project here.
// Firebase console → Project settings → General → "Your apps" → SDK setup and configuration.
// This is safe to make public — Firebase web API keys are not secret;
// access is controlled by the security rules you set in Firestore, not by hiding this file.
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
