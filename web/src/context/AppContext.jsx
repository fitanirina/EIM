import { createContext, useContext, useEffect, useState } from 'react';
import { getProfile } from '../config/profiles';

const AppContext = createContext(null);

const ROLE_TO_PROFILE = {
  usager: 'usager',
  pme: 'pme',
  gestionnaire: 'gestionnaire',
  technicien: 'technicien',
  autorite: 'autorite',
  utilizzatore: 'usager'
};

export function AppProvider({ children }) {
  const [profileKey, setProfileKey] = useState(() => localStorage.getItem('eim_profile') || 'usager');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('eim_dark') === '1');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [dashboards, setDashboards] = useState({});
  const dashboard = dashboards[profileKey] || null;
  const [loading, setLoading] = useState(false);
  const [alertCount, setAlertCount] = useState(2);
  const [toasts, setToasts] = useState([]);
  const [apiCache, setApiCache] = useState({});

  const showToast = (text, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).slice(2, 9);
    const t = { id, text, type };
    setToasts((s) => [...s, t]);
    setTimeout(() => {
      setToasts((s) => s.filter((x) => x.id !== id));
    }, duration);
  };

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eim_user')) || null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('eim_token'));

  const profile = getProfile(profileKey);
  const authenticated = Boolean(token && user);

  useEffect(() => {
    localStorage.setItem('eim_profile', profileKey);
  }, [profileKey]);

  useEffect(() => {
    localStorage.setItem('eim_dark', darkMode ? '1' : '0');
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (user?.role) {
      setProfileKey(ROLE_TO_PROFILE[user.role] || 'usager');
    }
  }, [user]);

  const loginUser = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('eim_token', newToken);
    localStorage.setItem('eim_user', JSON.stringify(newUser));
    const mappedRole = ROLE_TO_PROFILE[newUser.role] || 'usager';
    setProfileKey(mappedRole);
  };

  const logout = (options = {}) => {
    const name = user?.prenom || profile?.label || 'utilisateur';
    const toastText = options.toastText || `Déconnecté(e), à bientôt ${name} !`;

    setToken(null);
    setUser(null);
    setProfileKey('usager');
    setDashboards({});
    setApiCache({});
    localStorage.removeItem('eim_token');
    localStorage.removeItem('eim_user');

    if (options.showToast !== false) {
      showToast(toastText, 'info');
    }
  };

  const changeProfile = (key) => {
    if (authenticated) return;
    setProfileKey(key);
    setMobileMenu(false);
  };

  const setDashboard = (data) => {
    if (!data) {
      setDashboards((prev) => ({ ...prev, [profileKey]: null }));
      return;
    }
    const key = data.__profileKey || profileKey;
    setDashboards((prev) => ({ ...prev, [key]: data }));
  };

  // Optimistic update: update state immediately, then invalidate cache on error
  const optimisticUpdate = (key, value, onRevert) => {
    setApiCache((prev) => ({ ...prev, [key]: value }));
    return () => {
      if (onRevert) {
        setApiCache((prev) => ({ ...prev, [key]: onRevert }));
      }
    };
  };

  const value = {
    profileKey,
    profile,
    changeProfile,
    darkMode,
    setDarkMode,
    sidebarOpen,
    setSidebarOpen,
    mobileMenu,
    setMobileMenu,
    dashboard,
    setDashboard,
    loading,
    setLoading,
    alertCount,
    setAlertCount,
    authenticated,
    user,
    token,
    loginUser,
    logout,
    toasts,
    showToast,
    apiCache,
    optimisticUpdate
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp doit être utilisé dans AppProvider');
  return ctx;
}
