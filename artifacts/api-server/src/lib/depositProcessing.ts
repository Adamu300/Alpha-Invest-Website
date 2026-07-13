import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { verifyTransaction } from "./paystack";
import { logger } from "./logger";
import { notifyUser } from "./notifications";

/** Referral bonus paid to the referrer on a referred user's first completed deposit. */
const REFERRAL_BONUS_RATE = 0.05;

/**
 * Verifies a Paystack transaction reference with Paystack itself (never
 * trusts the client) and, if genuinely successful, credits the wallet
 * exactly once. Safe to call multiple times for the same reference — the
 * transaction doc's status is the idempotency guard.
 */
export async function verifyAndCreditDeposit(
  reference: string,
): Promise<{ status: string; amount?: number; alreadyProcessed?: boolean }> {
  const txRef = adminDb.collection("transactions").doc(reference);
  const txSnap = await txRef.get();

  if (!txSnap.exists) {
    return { status: "unknown_reference" };
  }

  const txData = txSnap.data()!;
  if (txData.status === "completed") {
    return { status: "completed", amount: txData.amount, alreadyProcessed: true };
  }

  const verification = await verifyTransaction(reference);

  if (verification.status !== "success") {
    await txRef.update({ status: "rejected" });
    return { status: "rejected" };
  }

  const amountNaira = verification.amount / 100;
  const uid = txData.uid as string;

  await adminDb.runTransaction(async (tx) => {
    const freshSnap = await tx.get(txRef);
    if (freshSnap.data()?.status === "completed") return;

    tx.update(txRef, { status: "completed" });
    tx.update(adminDb.collection("users").doc(uid), {
      walletBalance: FieldValue.increment(amountNaira),
    });
  });

  await maybeCreditReferralBonus(uid, amountNaira);
  await notifyUser(
    uid,
    "deposit_credited",
    "Deposit Successful",
    `Your deposit of ₦${amountNaira.toLocaleString()} has been credited to your wallet.`,
  );

  logger.info({ reference, uid, amountNaira }, "Deposit verified and credited");
  return { status: "completed", amount: amountNaira };
}

async function maybeCreditReferralBonus(uid: string, depositAmount: number) {
  const userSnap = await adminDb.collection("users").doc(uid).get();
  const referredBy = userSnap.data()?.referredBy as string | null | undefined;
  if (!referredBy) return;

  // Only pay the bonus on this user's first completed deposit.
  const priorDeposits = await adminDb
    .collection("transactions")
    .where("uid", "==", uid)
    .where("type", "==", "deposit")
    .where("status", "==", "completed")
    .get();

  if (priorDeposits.size > 1) return;

  const bonus = Math.round(depositAmount * REFERRAL_BONUS_RATE * 100) / 100;
  if (bonus <= 0) return;

  await adminDb.collection("transactions").add({
    uid: referredBy,
    type: "referral_bonus",
    amount: bonus,
    method: null,
    status: "completed",
    reference: null,
    bankDetails: null,
    createdAt: FieldValue.serverTimestamp(),
  });

  await adminDb.collection("users").doc(referredBy).update({
    walletBalance: FieldValue.increment(bonus),
    referralEarnings: FieldValue.increment(bonus),
  });

  await notifyUser(
    referredBy,
    "referral_bonus",
    "Referral Bonus Earned",
    `You earned a ₦${bonus.toLocaleString()} referral bonus from a friend's first deposit.`,
  );

  logger.info({ referredBy, uid, bonus }, "Referral bonus credited");
}
