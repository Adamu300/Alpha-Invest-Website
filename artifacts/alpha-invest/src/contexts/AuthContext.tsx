import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile as firebaseUpdateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { generateReferralCode, findUidByReferralCode } from '@/lib/referrals';
import type { UserProfile } from '@/lib/types';

const STARTING_BALANCE = 0;

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signUp: (
    email: string,
    password: string,
    displayName: string,
    referralCode?: string,
  ) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  adminSignIn: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateUserProfile: (data: { displayName?: string; phone?: string; address?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function loadProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const loadedProfile = await loadProfile(firebaseUser.uid);
        setProfile(loadedProfile);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signUp = async (
    email: string,
    password: string,
    displayName: string,
    referralCode?: string,
  ) => {
    const referredBy = referralCode ? await findUidByReferralCode(referralCode) : null;

    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await firebaseUpdateProfile(credential.user, { displayName });

    const newProfile: UserProfile = {
      uid: credential.user.uid,
      email,
      displayName,
      phone: null,
      address: null,
      role: 'user',
      walletBalance: STARTING_BALANCE,
      referralCode: generateReferralCode(credential.user.uid),
      referredBy,
      referralEarnings: 0,
      createdAt: Date.now(),
    };

    await setDoc(doc(db, 'users', credential.user.uid), {
      ...newProfile,
      createdAt: serverTimestamp(),
    });

    setProfile(newProfile);
  };

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const adminSignIn = async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const loadedProfile = await loadProfile(credential.user.uid);
    if (!loadedProfile || loadedProfile.role !== 'admin') {
      await firebaseSignOut(auth);
      throw new Error('This account does not have admin access.');
    }
    setProfile(loadedProfile);
  };

  const signOutUser = async () => {
    await firebaseSignOut(auth);
  };

  const updateUserProfile = async (data: { displayName?: string; phone?: string; address?: string }) => {
    if (!user) throw new Error('Not signed in');
    await updateDoc(doc(db, 'users', user.uid), data);
    if (data.displayName) {
      await firebaseUpdateProfile(user, { displayName: data.displayName });
    }
    setProfile((prev) => (prev ? { ...prev, ...data } : prev));
  };

  const value: AuthContextValue = {
    user,
    profile,
    loading,
    isAdmin: profile?.role === 'admin',
    signUp,
    signIn,
    adminSignIn,
    signOutUser,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
