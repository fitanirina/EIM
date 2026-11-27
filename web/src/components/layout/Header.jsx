import { useState } from 'react';
import {
  Zap, Bell, ChevronDown, Menu, Moon, Sun, LogOut, User
} from 'lucide-react';
import { PROFILES } from '../../config/profiles';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';

export default function Header() {
  const {
    profile,
    profileKey,
    changeProfile,
    darkMode,
    setDarkMode,
    setMobileMenu,
    setSidebarOpen,
    sidebarOpen,
    authenticated,
    user,
    logout
  } = useApp();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed left-0 right-0 top-0 z-40 h-16 border-b border-eim-border bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex h-full items-center justify-between gap-4 px-4 lg:px-6">
        <div className="flex items-center gap-3">
          {authenticated && (
            <>
              <button
                type="button"
                className="rounded-lg p-2 text-eim-muted hover:bg-slate-100 lg:hidden"
                onClick={() => setMobileMenu(true)}
                aria-label="Menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="hidden rounded-lg p-2 text-eim-muted hover:bg-slate-100 lg:block"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Réduire sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
            </>
          )}
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-eim-primary text-white">
              <Zap className="h-5 w-5" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-eim-text dark:text-white">EIM Energy Manager</h1>
              <p className="text-xs text-eim-muted">Madagascar</p>
            </div>
          </div>
        </div>

        {!authenticated ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg border border-eim-border bg-white px-3 py-2 text-sm text-eim-text hover:bg-slate-100"
              onClick={() => navigate('/login')}
            >
              Connexion
            </button>
            <button
              type="button"
              className="rounded-lg bg-eim-primary px-3 py-2 text-sm font-semibold text-white hover:bg-eim-primary/90"
              onClick={() => navigate('/register')}
            >
              Inscription
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="rounded-lg p-2 text-eim-muted hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Mode sombre"
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button
              type="button"
              className="relative rounded-lg p-2 text-eim-muted hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 rounded-lg border border-eim-border px-2 py-1.5 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-eim-success/20 text-eim-success">
                  <User className="h-4 w-4" />
                </div>
                <span className="hidden max-w-[100px] truncate text-sm font-medium sm:inline">{user?.prenom || profile.label}</span>
                <ChevronDown className="h-4 w-4 text-eim-muted" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-lg border border-eim-border bg-white py-1 shadow-lg dark:border-slate-600 dark:bg-slate-800">
                  <p className="border-b border-eim-border px-3 py-2 text-xs text-eim-muted">Profil connecté</p>
                  <div className="px-3 py-2 text-sm text-eim-text">{user?.prenom} {user?.nom}</div>
                  <div className="px-3 py-2 text-sm text-eim-muted">Rôle : {profile.label}</div>
                  <button
                    type="button"
                    className="mt-2 flex w-full items-center gap-2 px-3 py-2 text-sm text-eim-danger hover:bg-red-50"
                    onClick={() => {
                      logout({ toastText: `Déconnecté(e) ${user?.prenom || ''}. À bientôt !` });
                      setMenuOpen(false);
                      setMobileMenu(false);
                      navigate('/login', { replace: true });
                    }}
                  >
                    <LogOut className="h-4 w-4" /> Déconnexion
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
