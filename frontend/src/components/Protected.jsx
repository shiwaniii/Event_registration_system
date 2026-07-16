import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Protected({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="container py-20 text-center text-muted-foreground">Loading…</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
