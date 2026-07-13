import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import type { InvestmentPlan, PlanId, PlanOverride } from '@/lib/types';

/**
 * Investment plan catalog. These are static, disclosed product terms (like a
 * fixed-term savings/investment product) — not a Firestore collection —
 * because they're app configuration, not user data. Rates are locked into
 * each Investment document at the time it's created, so changing a plan
 * here never retroactively changes an existing investor's terms.
 */
export const INVESTMENT_PLANS: InvestmentPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    minAmount: 5000,
    maxAmount: 49999,
    dailyRatePercent: 0.5,
    durationDays: 30,
    description: 'A low-commitment entry plan for first-time investors.',
  },
  {
    id: 'silver',
    name: 'Silver',
    minAmount: 50000,
    maxAmount: 199999,
    dailyRatePercent: 0.8,
    durationDays: 30,
    description: 'A balanced plan for investors ready to grow their capital.',
  },
  {
    id: 'gold',
    name: 'Gold',
    minAmount: 200000,
    maxAmount: 999999,
    dailyRatePercent: 1.1,
    durationDays: 45,
    description: 'A higher-yield plan for established investors.',
  },
  {
    id: 'vip',
    name: 'VIP',
    minAmount: 1000000,
    maxAmount: null,
    dailyRatePercent: 1.5,
    durationDays: 60,
    description: 'Our top-tier plan for high-net-worth investors.',
  },
];

export function getPlanById(id: PlanId): InvestmentPlan | undefined {
  return INVESTMENT_PLANS.find((plan) => plan.id === id);
}

export function getPlanForAmount(amount: number): InvestmentPlan | undefined {
  return INVESTMENT_PLANS.find(
    (plan) => amount >= plan.minAmount && (plan.maxAmount === null || amount <= plan.maxAmount),
  );
}

/**
 * Live catalog: the static defaults above, layered with any admin edits
 * stored in Firestore (`planOverrides/{planId}`). Investments already
 * created keep their originally locked-in terms regardless of later edits
 * here — see `createInvestment`.
 */
export function useInvestmentPlans() {
  const [plans, setPlans] = useState<InvestmentPlan[]>(INVESTMENT_PLANS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = onSnapshot(collection(db, 'planOverrides'), (snapshot) => {
      const overrides = new Map<string, PlanOverride>();
      snapshot.docs.forEach((docSnap) => {
        overrides.set(docSnap.id, docSnap.data() as PlanOverride);
      });
      const merged = INVESTMENT_PLANS
        .map((plan) => ({ ...plan, ...overrides.get(plan.id) }))
        .filter((plan: any) => plan.active !== false);
      setPlans(merged);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return { plans, loading };
}

/** Saves an admin edit for one plan. Merges onto the static defaults. */
export async function savePlanOverride(planId: PlanId, override: PlanOverride) {
  await setDoc(doc(db, 'planOverrides', planId), override, { merge: true });
}
