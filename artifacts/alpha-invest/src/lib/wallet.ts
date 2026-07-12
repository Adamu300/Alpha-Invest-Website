import {
  addDoc,
  collection,
  doc,
  getDoc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import type { Transaction, WithdrawalBankDetails } from '@/lib/types';

/** Minimum withdrawal request amount, in Naira. */
export const MIN_WITHDRAWAL = 5000;

/**
 * Real-time list of the current user's transactions, newest first.
 */
export function useTransactions(uid: string | undefined) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'transactions'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rows: Transaction[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          uid: data.uid,
          type: data.type,
          amount: data.amount,
          method: data.method ?? null,
          status: data.status,
          reference: data.reference ?? null,
          bankDetails: data.bankDetails ?? null,
          createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
        };
      });
      setTransactions(rows);
      setLoading(false);
    });

    return unsubscribe;
  }, [uid]);

  return { transactions, loading };
}

/**
 * Withdrawal request flow: reserves the funds by debiting the wallet
 * immediately and records a pending request with the payout bank details.
 * An admin reviews and either marks it paid (after sending the money
 * outside the app) or rejects it, which refunds the wallet. No money
 * actually leaves the platform automatically — see AdminDashboard.
 */
export async function createWithdrawal(
  uid: string,
  amount: number,
  bankDetails: WithdrawalBankDetails,
) {
  if (amount < MIN_WITHDRAWAL) {
    throw new Error(`Minimum withdrawal amount is ${MIN_WITHDRAWAL}.`);
  }

  const userSnap = await getDoc(doc(db, 'users', uid));
  const currentBalance = userSnap.exists() ? userSnap.data().walletBalance ?? 0 : 0;

  if (amount > currentBalance) {
    throw new Error('Withdrawal amount exceeds available wallet balance.');
  }

  await addDoc(collection(db, 'transactions'), {
    uid,
    type: 'withdrawal',
    amount,
    method: null,
    status: 'pending',
    reference: null,
    bankDetails,
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'users', uid), {
    walletBalance: increment(-amount),
  });
}
