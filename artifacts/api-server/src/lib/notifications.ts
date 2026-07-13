import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";

export type NotificationKind =
  | "deposit_credited"
  | "withdrawal_approved"
  | "withdrawal_rejected"
  | "profit_accrued"
  | "investment_matured"
  | "referral_bonus"
  | "general";

/**
 * Writes an in-app notification for a real, already-verified event. Never
 * call this to announce something that hasn't actually happened yet.
 */
export async function notifyUser(uid: string, kind: NotificationKind, title: string, body: string) {
  await adminDb.collection("notifications").add({
    uid,
    kind,
    title,
    body,
    read: false,
    createdAt: FieldValue.serverTimestamp(),
  });
}
