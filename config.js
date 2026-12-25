// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCx6HVwpZ6xf-1epcJYxi-s3LYKtnaGqzo",
  authDomain: "slechan-respect-8ee2a.firebaseapp.com",
  databaseURL: "https://slechan-respect-8ee2a-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "slechan-respect-8ee2a",
  storageBucket: "slechan-respect-8ee2a.firebasestorage.app",
  messagingSenderId: "347120552679",
  appId: "1:347120552679:web:86199b01a1040966f0f042",
  measurementId: "G-PW8TNV4HD4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCx6HVwpZ6xf-1epcJYxi-s3LYKtnaGqzo_apiKey",
  authDomain: "slechan-respect-8ee2a.firebaseapp.com",
  databaseURL: "https://slechan-respect-8ee2a-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "slechan-respect-8ee2a",
  appId: "1:347120552679:web:86199b01a1040966f0f042"
};
const ROSTER = [];            // 예: ["20230101 홍길동","20230102 김철수"]  (비워두면 직접 입력)
const GAME_MIN = 20;          // 게임 시간(분)
/* =================================== */
