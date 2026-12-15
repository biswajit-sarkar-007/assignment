import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/authContextValue';
import Spinner from './Spinner';

export default function ProtectedRoute() {
  const { token, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0e11]">
        <Spinner size="lg" label="Checking session..." />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
