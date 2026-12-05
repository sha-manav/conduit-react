import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context';

interface GuardProps {
  children?: ReactNode;
  redirectTo?: string;
}

/** Only authenticated users get through; guests go to `redirectTo` (default '/'). */
export function RequireAuth({ children, redirectTo = '/' }: GuardProps) {
  const { status } = useAuth();
  if (status === 'loading') return null;
  if (status !== 'authenticated') return <Navigate to={redirectTo} replace />;
  return <>{children ?? <Outlet />}</>;
}

/** Only guests get through; authenticated users go to '/'. */
export function GuestOnly({ children }: GuardProps) {
  const { status } = useAuth();
  if (status === 'loading') return null;
  if (status === 'authenticated') return <Navigate to="/" replace />;
  return <>{children ?? <Outlet />}</>;
}
