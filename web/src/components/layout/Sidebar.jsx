import * as Icons from 'lucide-react';
import { NAV_BY_PROFILE } from '../../config/profiles';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';

export default function Sidebar({ mobile = false }) {
  const { profileKey, page, setMobileMenu, sidebarOpen } = useApp();
  const navigate = useNavigate();
  const items = NAV_BY_PROFILE[profileKey] || NAV_BY_PROFILE.usager;

  const width = sidebarOpen ? 'w-64' : 'w-[72px]';
  const base = mobile
    ? 'fixed inset-y-0 left-0 z-50 w-64 bg-white pt-16 shadow-xl dark:bg-slate-900 lg:hidden'
    : `hidden lg:fixed lg:bottom-16 lg:left-0 lg:top-16 lg:block lg:border-r lg:border-eim-border lg:bg-white lg:pt-4 dark:lg:border-slate-700 dark:lg:bg-slate-900 ${width} transition-all duration-300`;

  return (
    <aside className={base}>
      <nav className="flex flex-col gap-1 px-2">
        {items.map((item) => {
          const Icon = Icons[item.icon] || Icons.Circle;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                navigate(`/${item.id}`);
                setMobileMenu(false);
              }}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-eim-primary text-white'
                  : 'text-eim-muted hover:bg-slate-100 hover:text-eim-text dark:hover:bg-slate-800'
              }`}
              title={item.label}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {(sidebarOpen || mobile) && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
