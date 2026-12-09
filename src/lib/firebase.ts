import { getApps, initializeApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import {
  getFirestore,
  type Firestore,
} from "firebase/firestore";
import { firebaseConfig } from "@/config/site";

const app = getApps()[0] ?? initializeApp(firebaseConfig);

let db: Firestore | undefined;
let auth: Auth | undefined;

// Cache memori bawaan SDK (tanpa IndexedDB persisten): situs ini realtime dan
// selalu online, jadi cache persisten hanya memicu error primary-lease antar-tab
// dan dump TimeoutError di console/terminal.
export function getDb(): Firestore {
  db ??= getFirestore(app);
  return db;
}

export function getAuthClient(): Auth {
  if (auth) return auth;
  auth = getAuth(app);
  return auth;
}
