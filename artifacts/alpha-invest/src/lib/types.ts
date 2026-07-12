export type UserRole = 'user' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone: string | null;
  address: string | null;
  role: UserRole;
  walletBalance: number;
  createdAt: number;
}

export type TransactionType = 'deposit' | 'withdrawal';
export type TransactionStatus = 'completed' | 'pending' | 'rejected';

export interface Transaction {
  id: string;
  uid: string;
  type: TransactionType;
  amount: number;
  method: string | null;
  status: TransactionStatus;
  createdAt: number;
}
