import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {

  apiKey: "AIzaSyBbhNDU90YaKDm_LPIuSwILR9yWFNVuCKo",

  authDomain: "heartlink-dating.firebaseapp.com",

  projectId: "heartlink-dating",

  storageBucket: "heartlink-dating.firebasestorage.app",

  messagingSenderId: "27449516248",

  appId: "1:27449516248:web:f3a2aa8082bde6e4a477ad"

};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);