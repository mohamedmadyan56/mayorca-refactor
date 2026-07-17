import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { createSession, getSession, clearSession, getToken, getVisitorId } from '../lib/session';

const AuthContext = createContext(null);

const DEFAULT_PERMISSIONS = {
  reports: { export: false, print: false },
  manifest: { export: false, print: false },
  contracts: { export: false, print: false, download: false },
  delegates: { export: false, print: false },
  delegateProfile: { export: false, print: false },
  flightRoutes: { export: false, print: false },
  pilgrims: { export: false },
  hajj: { print: false },
  documents: { download: false, upload: false }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const logoutRef = useRef(null);

  useEffect(() => {
    const session = getSession();
    if (session?.user) setUser(session.user);
    setLoading(false);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    window.location.reload();
  }, []);

  logoutRef.current = logout;

  useEffect(() => {
    if (!user || user.type === 'admin') return;

    const checkDeviceStatus = async () => {
      const token = getToken();
      const visitorId = getVisitorId();
      if (!token || !visitorId) return;

      try {
        const res = await fetch('/api/activities', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        if (json.success) {
          const devices = json.data || [];
          const currentDevice = devices.find(
            d => d.type === 'fingerprint' && d.visitorId === visitorId
          );
          if (currentDevice && currentDevice.isActive === false) {
            alert('تم تعطيل هذا الجهاز من قبل المدير. سيتم تسجيل خروجك تلقائياً.');
            logoutRef.current?.();
          }
        }
      } catch {}
    };

    const interval = setInterval(checkDeviceStatus, 30000);
    checkDeviceStatus();

    return () => clearInterval(interval);
  }, [user]);

  const login = useCallback((userData, token, visitorId) => {
    createSession(userData, token, visitorId);
    setUser(userData);
  }, []);

  const can = useCallback((feature, action) => {
    if (!user) return false;
    if (user.type === 'admin') return true;
    if (user.type === 'employee') {
      return user.permissions?.[feature]?.[action] === true;
    }
    return false;
  }, [user]);

  const isAdmin = user?.type === 'admin';
  const isEmployee = user?.type === 'employee';

  return (
    <AuthContext.Provider value={{ user, login, logout, can, isAdmin, isEmployee, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export { DEFAULT_PERMISSIONS };
