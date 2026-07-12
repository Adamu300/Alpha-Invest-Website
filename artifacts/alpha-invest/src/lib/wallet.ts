import {
  addDoc,
  collection,
  doc,
  getDoc,
  increment,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Transaction } from '@/lib/types';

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
 * Demo deposit flow: records a completed deposit transaction and credits the
 * wallet balance immediately (no real payment processor is connected).
 */
export async function createDeposit(uid: string, amount: number, method: string) {
  await addDoc(collection(db, 'transactions'), {
    uid,
    type: 'deposit',
    amount,
    method,
    status: 'completed',
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'users', uid), {
    walletBalance: increment(amount),
  });
}

/**
 * Demo withdrawal flow: records a pending withdrawal request and reserves
 * the funds by debiting the wallet balance right away.
 */
export async function createWithdrawal(uid: string, amount: number) {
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
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'users', uid), {
    walletBalance: increment(-amount),
  });
}
