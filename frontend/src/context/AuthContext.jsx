import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { adminService } from '@/services/adminService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const hydrateSession = useCallback(async (session) => {
    if (!session?.user || session.user.app_metadata?.role !== 'admin') {
      setAdmin(null);
      setIsLoading(false);
      return;
    }

    try {
      const profile = await adminService.getMe();
      setAdmin(profile);
    } catch {
      setAdmin(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) hydrateSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) hydrateSession(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateSession]);

  const login = async (credentials) => {
    const { admin: loggedInAdmin } = await adminService.login(credentials);
    setAdmin(loggedInAdmin);
    return loggedInAdmin;
  };

  const logout = async () => {
    try {
      await adminService.logout();
    } finally {
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        setAdmin,
        isAuthenticated: Boolean(admin),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
