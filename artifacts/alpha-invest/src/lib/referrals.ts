import { collection, getDocs, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import type { UserProfile } from '@/lib/types';

/** Deterministic-ish, human-shareable referral code from a uid. */
export function generateReferralCode(uid: string): string {
  return `ALPHA-${uid.slice(0, 6).toUpperCase()}`;
}

/** Looks up the uid behind a referral code, if any. */
export async function findUidByReferralCode(code: string): Promise<string | null> {
  const trimmed = code.trim();
  if (!trimmed) return null;
  const snap = await getDocs(query(collection(db, 'users'), where('referralCode', '==', trimmed)));
  if (snap.empty) return null;
  return snap.docs[0].id;
}

interface ReferralStats {
  referredCount: number;
  loading: boolean;
}

/**
 * Real-time count of accounts that signed up with this user's referral
 * code. Referral bonuses themselves are credited by the api-server only
 * once a referred user's deposit is verified with Paystack — never
 * fabricated client-side.
 */
export function useReferralStats(uid: string | undefined): ReferralStats {
  const [referredCount, setReferredCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setReferredCount(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(collection(db, 'users'), where('referredBy', '==', uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReferredCount(snapshot.size);
      setLoading(false);
    });

    return unsubscribe;
  }, [uid]);

  return { referredCount, loading };
}

export function referralShareLink(profile: UserProfile): string {
  return `${window.location.origin}${import.meta.env.BASE_URL}register?ref=${profile.referralCode}`;
}
