import { Navigate, useLocation } from 'react-router-dom';
import { Film } from 'lucide-react';
import { useAuth } from '../context/useAuth';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <div className="flex h-11 w-11 animate-pulse items-center justify-center rounded-xl border border-red-600/40 bg-red-600/15 text-red-500">
          <Film className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium text-zinc-400">Verifying your session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
