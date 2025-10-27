import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import LoadingFullScreen from '../ui/LoadingFullScreen';

const RequireAuth = ({ children, redirectTo = '/auth/login', loadingMessage = 'Authenticating...' }) => {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(redirectTo);
    }
  }, [loading, user, router, redirectTo]);

  if (loading) return <LoadingFullScreen message={loadingMessage} />;
  if (!user) return null; // redirect in progress
  return children;
};

export default RequireAuth;
