import {
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { createNotification } from '@/lib/notifications';
import { formatNaira } from '@/lib/currency';
import type { Transaction, UserProfile, UserRole } from '@/lib/types';

/**
 * Real-time list of withdrawal requests awaiting admin review, oldest
 * first. Requires the signed-in user to satisfy the admin Firestore rule
 * (role == "admin" on their own profile doc) to read across all users.
 */
export function usePendingWithdrawals() {
  const [withdrawals, setWithdrawals] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = query(
      collection(db, 'transactions'),
      where('type', '==', 'withdrawal'),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'asc'),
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
      setWithdrawals(rows);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { withdrawals, loading };
}

/**
 * Marks a withdrawal as paid. This does not move any money — it records
 * that the admin has sent the funds to the investor's bank account outside
 * the app (e.g. via their own bank or Paystack dashboard).
 */
export async function approveWithdrawal(transactionId: string, uid: string, amount: number) {
  await updateDoc(doc(db, 'transactions', transactionId), { status: 'approved' });
  await createNotification(
    uid,
    'withdrawal_approved',
    'Withdrawal Approved',
    `Your withdrawal of ${formatNaira(amount)} has been approved and sent to your bank account.`,
  );
}

/** Rejects a withdrawal and refunds the reserved amount back to the wallet. */
export async function rejectWithdrawal(transactionId: string, uid: string, amount: number) {
  await updateDoc(doc(db, 'transactions', transactionId), { status: 'rejected' });
  await updateDoc(doc(db, 'users', uid), { walletBalance: increment(amount) });
  await createNotification(
    uid,
    'withdrawal_rejected',
    'Withdrawal Rejected',
    `Your withdrawal request of ${formatNaira(amount)} was rejected and the amount has been refunded to your wallet.`,
  );
}

/** Real-time list of every deposit transaction across all users, newest first. */
export function useAllDeposits() {
  const [deposits, setDeposits] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = query(
      collection(db, 'transactions'),
      where('type', '==', 'deposit'),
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
      setDeposits(rows);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return { deposits, loading };
}

/** Real-time list of every registered user, newest first. Admin-only in the UI. */
export function useAllUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map((docSnap) => docSnap.data() as UserProfile));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return { users, loading };
}

/** Promotes or demotes a user's admin access. */
export async function setUserRole(uid: string, role: UserRole) {
  await updateDoc(doc(db, 'users', uid), { role });
}
