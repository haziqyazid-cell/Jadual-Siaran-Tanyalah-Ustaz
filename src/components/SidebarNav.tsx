import React from 'react';
import {
  Archive,
  CalendarDays,
  Handshake,
  LogIn,
  LogOut,
  Plus,
  Tv,
} from 'lucide-react';
import type { User } from 'firebase/auth';

interface SidebarNavProps {
  activeSection: 'schedule' | 'archive' | 'clients';
  onNavigate: (section: 'schedule' | 'archive' | 'clients') => void;
  onAddEpisode: () => void;
  user: User | null;
  authReady: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeSection,
  onNavigate,
  onAddEpisode,
  user,
  authReady,
  onSignIn,
  onSignOut,
}) => {
  const navItems: {
    id: 'schedule' | 'archive' | 'clients';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'schedule', label: 'Jadual Siaran', icon: CalendarDays },
    { id: 'archive', label: 'Arkib & Carian', icon: Archive },
    { id: 'clients', label: 'Client & Slot', icon: Handshake },
  ];

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'AZ';

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col justify-between h-screen w-64 px-4 py-6 fixed left-0 top-0 z-40 bg-surface-container-low border-r border-outline-variant">
        <div>
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary-container/20 border border-primary-container/40 flex items-center justify-center text-primary shrink-0">
              <Tv className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold text-on-surface leading-tight truncate">
                Arkib Siaran
              </h1>
              <p className="text-xs text-on-surface-variant truncate">
                Tanyalah Ustaz Hub
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Navigasi Utama" className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'text-primary font-semibold bg-surface-container-high'
                      : 'text-on-surface-variant font-medium hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer CTA & Studio Auth */}
        <div className="pt-4 border-t border-outline-variant/60 space-y-3">
          <button
            type="button"
            onClick={onAddEpisode}
            className="w-full flex items-center justify-center gap-2 bg-primary-container hover:bg-primary text-on-primary-container text-sm font-semibold py-2.5 px-4 rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Tambah Episod</span>
          </button>

          <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-surface-container/70 border border-outline-variant/60">
            <div className="flex items-center gap-2.5 min-w-0">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Profil Studio'}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-outline-variant"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-primary text-xs font-semibold shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-on-surface truncate">
                  {user ? user.displayName || 'Studio TV3 / TV9' : 'Studio TV3 / TV9'}
                </p>
                <p className="text-[11px] text-on-surface-variant truncate">
                  {user
                    ? 'Awan Disambungkan'
                    : authReady
                    ? 'Pratonton Tempatan'
                    : 'Menyemak Akses...'}
                </p>
              </div>
            </div>

            {authReady && (
              user ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Log Keluar"
                  aria-label="Log Keluar"
                  className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-surface-container-high transition-colors shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  title="Log Masuk Google"
                  aria-label="Log Masuk Google"
                  className="p-1.5 rounded-lg text-primary hover:bg-surface-container-high transition-colors shrink-0"
                >
                  <LogIn className="w-4 h-4" />
                </button>
              )
            )}
          </div>
        </div>
      </aside>

      {/* Mobile BottomNavBar (Height: 64px <= 15% mobile viewport) */}
      <nav
        aria-label="Navigasi Mudah Alih"
        className="fixed bottom-0 left-0 w-full z-50 flex lg:hidden justify-around items-center px-2 h-16 bg-surface-container-low border-t border-outline-variant"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center rounded-xl px-3 py-1 transition-all duration-150 active:scale-95 whitespace-nowrap ${
                isActive
                  ? 'bg-primary-container text-on-primary-container font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
