import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { logger } from "./logger";
import { notifyUser } from "./notifications";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Credits any whole days of profit an active investment has earned since it
 * was last paid, based on the daily rate locked in when the investment was
 * created. Idempotent: driven by `accrualsPaid`, safe to call repeatedly
 * (cron + on-demand admin trigger both call this).
 */
export async function runDailyAccrual(): Promise<{ investmentsAccrued: number }> {
  const now = Date.now();
  const activeSnap = await adminDb.collection("investments").where("status", "==", "active").get();

  let investmentsAccrued = 0;

  for (const investmentDoc of activeSnap.docs) {
    const investment = investmentDoc.data();
    const daysElapsed = Math.floor((now - investment.startDate) / MS_PER_DAY);
    const owedDays = Math.min(investment.durationDays, daysElapsed) - (investment.accrualsPaid ?? 0);

    if (owedDays <= 0) continue;

    const dailyProfit = investment.amount * (investment.dailyRatePercent / 100);
    const profit = Math.round(dailyProfit * owedDays * 100) / 100;
    const newAccrualsPaid = (investment.accrualsPaid ?? 0) + owedDays;
    const isComplete = newAccrualsPaid >= investment.durationDays;

    await adminDb.runTransaction(async (tx) => {
      tx.update(investmentDoc.ref, {
        accrualsPaid: newAccrualsPaid,
        totalEarned: FieldValue.increment(profit),
        status: isComplete ? "completed" : "active",
      });
      tx.update(adminDb.collection("users").doc(investment.uid), {
        walletBalance: FieldValue.increment(profit + (isComplete ? investment.amount : 0)),
      });
    });

    await adminDb.collection("transactions").add({
      uid: investment.uid,
      type: "profit",
      amount: profit,
      method: investment.planName,
      status: "completed",
      reference: null,
      bankDetails: null,
      createdAt: FieldValue.serverTimestamp(),
    });

    if (isComplete) {
      await adminDb.collection("transactions").add({
        uid: investment.uid,
        type: "principal_return",
        amount: investment.amount,
        method: investment.planName,
        status: "completed",
        reference: null,
        bankDetails: null,
        createdAt: FieldValue.serverTimestamp(),
      });
      await notifyUser(
        investment.uid,
        "investment_matured",
        `${investment.planName} Plan Matured`,
        `Your investment has completed its term. ₦${investment.amount.toLocaleString()} principal plus profit has been returned to your wallet.`,
      );
    } else {
      await notifyUser(
        investment.uid,
        "profit_accrued",
        "Profit Credited",
        `₦${profit.toLocaleString()} in profit was credited from your ${investment.planName} plan.`,
      );
    }

    investmentsAccrued += 1;
  }

  logger.info({ investmentsAccrued }, "Investment profit accrual run complete");
  return { investmentsAccrued };
}
