import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { logger } from "./logger";

const serviceAccountJson = process.env["FIREBASE_SERVICE_ACCOUNT_KEY"];

if (!serviceAccountJson) {
  logger.error(
    "FIREBASE_SERVICE_ACCOUNT_KEY is not set. Paystack verification, webhooks, and profit accrual will fail until it is configured.",
  );
}

const serviceAccount = serviceAccountJson
  ? (JSON.parse(serviceAccountJson) as Record<string, string>)
  : undefined;

const firebaseAdminApp = getApps().length
  ? getApps()[0]!
  : initializeApp(serviceAccount ? { credential: cert(serviceAccount) } : {});

export const adminDb = getFirestore(firebaseAdminApp);
export const adminAuth = getAuth(firebaseAdminApp);
