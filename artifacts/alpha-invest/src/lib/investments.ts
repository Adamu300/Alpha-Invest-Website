import {
  addDoc,
  collection,
  doc,
  getDoc,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import type { Investment, InvestmentPlan } from '@/lib/types';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Moves funds from the user's wallet into a new investment locked to the
 * plan's disclosed rate and duration at the time of investing.
 */
export async function createInvestment(uid: string, plan: InvestmentPlan, amount: number) {
  if (amount < plan.minAmount || (plan.maxAmount !== null && amount > plan.maxAmount)) {
    throw new Error(`Amount must be within the ${plan.name} plan's range.`);
  }

  const userRef = doc(db, 'users', uid);

  await runTransaction(db, async (tx) => {
    const userSnap = await tx.get(userRef);
    const balance = userSnap.exists() ? userSnap.data().walletBalance ?? 0 : 0;
    if (amount > balance) {
      throw new Error('Investment amount exceeds available wallet balance.');
    }
    tx.update(userRef, { walletBalance: increment(-amount) });
  });

  await addDoc(collection(db, 'investments'), {
    uid,
    planId: plan.id,
    planName: plan.name,
    amount,
    dailyRatePercent: plan.dailyRatePercent,
    durationDays: plan.durationDays,
    accrualsPaid: 0,
    totalEarned: 0,
    status: 'active',
    startDate: Date.now(),
    createdAt: serverTimestamp(),
  });

  await addDoc(collection(db, 'transactions'), {
    uid,
    type: 'investment',
    amount,
    method: plan.name,
    status: 'completed',
    reference: null,
    bankDetails: null,
    createdAt: serverTimestamp(),
  });
}

/**
 * Real-time list of the current user's investments, newest first. Daily
 * profit is credited server-side (see the api-server accrual job) — this
 * hook only reads whatever has actually been posted to `totalEarned`.
 */
export function useInvestments(uid: string | undefined) {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setInvestments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'investments'),
      where('uid', '==', uid),
      orderBy('startDate', 'desc'),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rows: Investment[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          uid: data.uid,
          planId: data.planId,
          planName: data.planName,
          amount: data.amount,
          dailyRatePercent: data.dailyRatePercent,
          durationDays: data.durationDays,
          accrualsPaid: data.accrualsPaid ?? 0,
          totalEarned: data.totalEarned ?? 0,
          status: data.status,
          startDate: data.startDate ?? Date.now(),
        };
      });
      setInvestments(rows);
      setLoading(false);
    });

    return unsubscribe;
  }, [uid]);

  return { investments, loading };
}

/**
 * Live projection of profit accrued so far for an investment, based on its
 * locked-in daily rate and elapsed whole days, capped at its duration. This
 * is a display estimate for "days until next accrual" — the authoritative,
 * wallet-crediting number is `totalEarned`, only ever written by the
 * server-side accrual job.
 */
export function projectedAccrualDays(investment: Investment): number {
  const daysElapsed = Math.floor((Date.now() - investment.startDate) / MS_PER_DAY);
  return Math.max(0, Math.min(investment.durationDays, daysElapsed) - investment.accrualsPaid);
}

export async function getWalletBalance(uid: string): Promise<number> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data().walletBalance ?? 0 : 0;
}
