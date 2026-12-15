import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import api, { TOKEN_STORAGE_KEY } from '../../services/api';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const [verifiedToken, setVerifiedToken] = useState(null);
  const [failedToken, setFailedToken] = useState(null);

  useEffect(() => {
    if (!token) return undefined;

    let isMounted = true;

    api
      .get('/api/auth/verify')
      .then(() => {
        if (isMounted) {
          setVerifiedToken(token);
        }
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        if (isMounted) {
          setFailedToken(token);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  if (!token || failedToken === token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (verifiedToken !== token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-5 py-3 text-sm">
          <span className="h-2 w-2 animate-ping rounded-full bg-cyan-400" />
          <span>Verifying admin session...</span>
        </div>
      </div>
    );
  }

  return children;
}
