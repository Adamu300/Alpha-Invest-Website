import type { ReactNode } from 'react';
import { Redirect } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Wrap any page that requires a signed-in user. Redirects to /login when
 * there is no authenticated user, once the initial auth check resolves.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Redirect to="/login" />;

  return <>{children}</>;
}

/**
 * Wrap the admin dashboard/pages. Redirects to /admin-login when the signed
 * in user is missing or is not flagged with role "admin" in Firestore.
 */
export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, profile, loading, isAdmin } = useAuth();

  if (loading) return null;
  if (!user || !profile || !isAdmin) return <Redirect to="/admin-login" />;

  return <>{children}</>;
}
