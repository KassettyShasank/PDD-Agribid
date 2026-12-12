import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Home,
  LogOut,
  PlusCircle,
  Settings,
  Sparkles,
  Sprout,
  Store,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Language } from '../types';
import { AppAvatar } from './ui';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: number;
}

export function AppShell({
  title,
  subtitle,
  showBack = false,
  accent = 'green',
  rightSlot,
  children,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  accent?: 'green' | 'blue' | 'purple';
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, logout, language, setLanguage, notifications, t } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const accentHeaderBg =
    accent === 'blue'
      ? 'bg-blue-600'
      : accent === 'purple'
      ? 'bg-purple-600'
      : 'bg-green-600';

  const activeNavBg =
    accent === 'blue' || user?.role === 'dealer'
      ? 'bg-blue-50 text-blue-700 font-semibold'
      : 'bg-green-50 text-green-700 font-semibold';

  const navItems: NavItem[] = React.useMemo(() => {
    if (user?.role === 'dealer') {
      return [
        { label: t('marketplace'), path: '/dealer-dashboard', icon: <Store className="h-5 w-5" /> },
        { label: t('performance'), path: '/analytics?variant=dealer', icon: <BarChart3 className="h-5 w-5" /> },
        { label: t('marketPriceTrends'), path: '/ai-market-insights', icon: <Sparkles className="h-5 w-5" /> },
        { label: t('notifications'), path: '/notifications', icon: <Bell className="h-5 w-5" />, badge: unreadCount },
        { label: t('profile'), path: '/profile', icon: <UserIcon className="h-5 w-5" /> },
        { label: t('settings'), path: '/settings', icon: <Settings className="h-5 w-5" /> },
      ];
    }
    return [
      { label: t('home'), path: '/farmer-dashboard', icon: <Home className="h-5 w-5" /> },
      { label: t('addNewCrop'), path: '/add-crop', icon: <PlusCircle className="h-5 w-5" /> },
      { label: t('analytics'), path: '/analytics?variant=farmer', icon: <BarChart3 className="h-5 w-5" /> },
      { label: t('marketPriceTrends'), path: '/ai-market-insights', icon: <Sparkles className="h-5 w-5" /> },
      { label: t('notifications'), path: '/notifications', icon: <Bell className="h-5 w-5" />, badge: unreadCount },
      { label: t('profile'), path: '/profile', icon: <UserIcon className="h-5 w-5" /> },
      { label: t('settings'), path: '/settings', icon: <Settings className="h-5 w-5" /> },
    ];
  }, [user?.role, t, unreadCount]);

  const handleLogout = () => {
    logout();
    navigate('/role-selection', { replace: true });
  };

  const langOptions: { code: Language; label: string }[] = [
    { code: 'en', label: 'EN' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'hi', label: 'हिं' },
  ];

  const isActive = (path: string) => {
    const base = path.split('?')[0];
    return location.pathname === base;
  };

  const mobileTabs = navItems.slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Desktop / Tablet Sidebar */}
      <aside className="hidden md:flex md:w-64 lg:w-72 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 bg-white z-30">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white shadow-sm">
            <Sprout className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 leading-tight">
              {t('appName')}
            </div>
            <div className="text-xs text-slate-500">{t('tagline')}</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition ${
                  active
                    ? activeNavBg
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4 space-y-3">
          {/* Quick Language Switcher */}
          <div className="flex items-center justify-between rounded-xl bg-slate-100 p-1">
            {langOptions.map((opt) => (
              <button
                key={opt.code}
                onClick={() => setLanguage(opt.code)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                  language === opt.code
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {user ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-2.5">
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2.5 text-left min-w-0"
              >
                <AppAvatar label={user.name} imageUri={user.profilePhoto} size={36} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900">
                    {user.name}
                  </div>
                  <div className="text-xs capitalize text-slate-500">
                    {user.role}
                  </div>
                </div>
              </button>
              <button
                onClick={handleLogout}
                title={t('logout')}
                className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 lg:pl-72 flex flex-col min-h-screen pb-16 md:pb-0">
        {/* Top Bar */}
        <header className={`${accentHeaderBg} text-white sticky top-0 z-20 shadow-xs`}>
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              {showBack ? (
                <button
                  onClick={() => navigate(-1)}
                  className="rounded-xl bg-white/15 p-2 hover:bg-white/25 transition"
                  aria-label="Back"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
              ) : null}
              <div className="min-w-0">
                <h1 className="truncate text-lg sm:text-xl font-bold">{title}</h1>
                {subtitle ? (
                  <p className="truncate text-xs sm:text-sm text-white/85">
                    {subtitle}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {rightSlot}
              <button
                onClick={() => navigate('/notifications')}
                className="relative rounded-xl bg-white/15 p-2 hover:bg-white/25 transition md:hidden"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 ? (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-400" />
                ) : null}
              </button>
              <button
                onClick={() => navigate('/profile')}
                className="rounded-xl bg-white/15 p-2 hover:bg-white/25 transition md:hidden"
                aria-label="Profile"
              >
                <UserIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white py-2 md:hidden">
        {mobileTabs.map((item) => {
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`relative flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-medium ${
                active ? 'text-green-600' : 'text-slate-500'
              }`}
            >
              {item.icon}
              <span className="max-w-[72px] truncate">{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="absolute right-2 top-0.5 h-2 w-2 rounded-full bg-red-500" />
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
