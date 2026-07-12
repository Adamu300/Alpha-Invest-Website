export type UserRole = 'user' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone: string | null;
  address: string | null;
  role: UserRole;
  walletBalance: number;
  referralCode: string;
  referredBy: string | null;
  referralEarnings: number;
  createdAt: number;
}

export type TransactionType =
  | 'deposit'
  | 'withdrawal'
  | 'investment'
  | 'profit'
  | 'principal_return'
  | 'referral_bonus';

export type TransactionStatus = 'completed' | 'pending' | 'approved' | 'rejected';

export interface WithdrawalBankDetails {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface Transaction {
  id: string;
  uid: string;
  type: TransactionType;
  amount: number;
  method: string | null;
  status: TransactionStatus;
  reference: string | null;
  bankDetails: WithdrawalBankDetails | null;
  createdAt: number;
}

export type PlanId = 'starter' | 'silver' | 'gold' | 'vip';

export interface InvestmentPlan {
  id: PlanId;
  name: string;
  minAmount: number;
  maxAmount: number | null;
  dailyRatePercent: number;
  durationDays: number;
  description: string;
}

export type InvestmentStatus = 'active' | 'completed';

export interface Investment {
  id: string;
  uid: string;
  planId: PlanId;
  planName: string;
  amount: number;
  dailyRatePercent: number;
  durationDays: number;
  accrualsPaid: number;
  totalEarned: number;
  status: InvestmentStatus;
  startDate: number;
}
