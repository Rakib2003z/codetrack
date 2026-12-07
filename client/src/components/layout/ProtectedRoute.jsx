import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../common/Spinner';

export const ProtectedRoute = () => {
  const { isAuthenticated, isLoading, hasHandle } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If handle is not verified and user is not already on /link-handle, redirect to /link-handle
  if (!hasHandle && location.pathname !== '/link-handle') {
    return <Navigate to="/link-handle" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
