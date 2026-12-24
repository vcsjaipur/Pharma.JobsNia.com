import { Bookmark, Home, Search, Send, UserPlus } from 'lucide-react';
import type { ActivePage } from './Header';

interface MobileBottomNavProps {
  activePage: ActivePage;
  savedCount: number;
  isSavedView: boolean;
  onHome: () => void;
  onFindJobs: () => void;
  onSaved: () => void;
  onCreateProfile: () => void;
  onApply: () => void;
}

export function MobileBottomNav({
  activePage,
  savedCount,
  isSavedView,
  onHome,
  onFindJobs,
  onSaved,
  onCreateProfile,
  onApply,
}: MobileBottomNavProps) {
  const items = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      active: activePage === 'home',
      onClick: onHome,
    },
    {
      id: 'jobs',
      label: 'Find Jobs',
      icon: Search,
      active: activePage === 'jobs' && !isSavedView,
      onClick: onFindJobs,
    },
    {
      id: 'saved',
      label: savedCount > 0 ? `Saved (${savedCount})` : 'Saved',
      icon: Bookmark,
      active: activePage === 'jobs' && isSavedView,
      onClick: onSaved,
    },
    {
      id: 'profile',
      label: 'Create Profile',
      icon: UserPlus,
      active: activePage === 'auth' || activePage === 'seeker-dashboard',
      onClick: onCreateProfile,
    },
    {
      id: 'apply',
      label: 'Apply',
      icon: Send,
      active: activePage === 'application',
      onClick: onApply,
    },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-t border-[#E6ECF2] px-1 h-16 grid grid-cols-5 items-center"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
              item.active ? 'text-[#1D6FD8] font-semibold' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
            <span className="text-[10px] leading-tight whitespace-nowrap truncate max-w-full px-0.5">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
