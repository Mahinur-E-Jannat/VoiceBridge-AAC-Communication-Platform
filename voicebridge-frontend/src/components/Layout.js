import { NavLink, Outlet, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

import { useAuth } from '../context/AuthContext';

const Icon = ({ name, className = '' }) => (
  <span className={`material-symbols-outlined ${className}`}
        style={{ fontSize: 'inherit' }} aria-hidden>{name}</span>
);

/* Sanctuary navigation. Labels follow the new design language while the
   routes stay mapped to the existing pages so nothing breaks. */
const NAV = [
  { to: '/',          label: 'Sanctuary',    icon: 'spa',         end: true },
  { to: '/boards',    label: 'Boards',       icon: 'dashboard'              },
  { to: '/community', label: 'Community',    icon: 'groups'                 },
  { to: '/icons',     label: 'Library',      icon: 'auto_awesome_mosaic'    },
  { to: '/assets/new',label: 'Voice Bridge', icon: 'graphic_eq'             },
  { to: '/analytics', label: 'Analytics',    icon: 'insights'               },
  { to: '/security',  label: 'Security',     icon: 'security'               },
  { to: '/settings',  label: 'Settings',     icon: 'settings'               },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const displayName = user?.first_name || user?.username || 'Caregiver';
  const initials = (displayName[0] || 'C').toUpperCase();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const clock = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

  const SidebarBody = ({ onNavigate }) => (
    <>
      {/* Brand */}
      <div className="px-2 mb-8">
        <div className="font-serif-display text-2xl font-bold text-on-surface">VoiceBridge</div>
        <div className="text-sm text-on-surface-variant">Peaceful Sanctuary</div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1.5 flex-1">
        {NAV.map(({ to, label, icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-colors ${
                isActive
                  ? 'bg-surface-container-lowest text-on-surface shadow-sanctuary'
                  : 'text-on-surface-variant hover:bg-surface-container-lowest/60'}`}>
            <Icon name={icon} className="text-[22px]" />
            <span className="text-[15px]">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Emergency support */}
      <Link to="/community" onClick={onNavigate}
            className="flex items-center justify-center gap-2 py-3 mb-4 rounded-full
                       bg-tertiary-container text-on-tertiary-container font-semibold
                       hover:opacity-90 transition-opacity">
        <Icon name="emergency" className="text-[20px]" />
        <span>Emergency Support</span>
      </Link>

      {/* User */}
      <div className="flex items-center gap-3 px-2">
        <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center
                        justify-center text-primary font-bold">{initials}</div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-on-surface truncate">{displayName}</div>
          <div className="text-[11px] uppercase tracking-wide text-on-surface-variant">
            Lead Caregiver
          </div>
        </div>
        <button onClick={() => { onNavigate?.(); logout(); }} title="Sign out"
                className="w-9 h-9 rounded-full flex items-center justify-center
                           text-on-surface-variant hover:bg-surface-container-lowest">
          <Icon name="logout" className="text-[20px]" />
        </button>
      </div>
    </>
  );

  return (
    <div className="h-full md:grid md:grid-cols-[280px_1fr] bg-background">

      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col px-6 py-7">
        <SidebarBody />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/30" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-background px-6 py-7
                            flex flex-col shadow-sanctuary-lg animate-[slidein_0.2s_ease]">
            <SidebarBody onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main */}
      <main className="overflow-y-auto flex flex-col p-4 md:p-8">
        {/* Greeting bar — a floating white pill, matching the Sanctuary design */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => setDrawerOpen(true)}
                  className="md:hidden w-11 h-11 rounded-full bg-surface-container-lowest
                             shadow-sanctuary flex items-center justify-center text-on-surface-variant">
            <Icon name="menu" />
          </button>

          <div className="flex-1 flex items-center justify-between
                          bg-surface-container-lowest rounded-full shadow-sanctuary
                          px-6 py-3.5">
            <div>
              <span className="font-serif-display text-lg text-on-surface">
                {greeting}, {displayName}.
              </span>
              <span className="hidden sm:inline text-on-surface-variant text-sm ml-2">
                Your sanctuary is ready.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-xs font-semibold text-on-surface-variant
                               bg-surface-container rounded-full px-3 py-1">{clock}</span>
              <button className="w-9 h-9 rounded-full flex items-center justify-center
                                 text-on-surface-variant hover:bg-surface-container">
                <Icon name="dark_mode" className="text-[20px]" />
              </button>
              <button className="w-9 h-9 rounded-full flex items-center justify-center
                                 text-on-surface-variant hover:bg-surface-container">
                <Icon name="notifications" className="text-[20px]" />
              </button>
            </div>
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  );
}
