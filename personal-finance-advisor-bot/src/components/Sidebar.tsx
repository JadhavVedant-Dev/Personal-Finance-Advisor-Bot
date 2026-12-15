import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  CreditCard,
  PieChart,
  Bot,
  Target,
  FileText,
  Code2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User as UserIcon,
  Sparkles,
} from 'lucide-react';
import { ViewType, User } from '../types';

interface SidebarProps {
  currentView: ViewType;
  onSelectView: (view: ViewType) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  user: User | null;
  onOpenProfile: () => void;
  onLogout: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  user,
  onOpenProfile,
  onLogout,
  isMobileOpen,
  onCloseMobile,
}) => {
  const navItems: { id: ViewType; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'income', label: 'Income Management', icon: <TrendingUp className="w-5 h-5 text-emerald-400" /> },
    { id: 'expenses', label: 'Expense Management', icon: <CreditCard className="w-5 h-5 text-rose-400" /> },
    { id: 'budget', label: 'Budget Planner', icon: <PieChart className="w-5 h-5 text-violet-400" /> },
    {
      id: 'advisor',
      label: 'AI Financial Advisor',
      icon: <Bot className="w-5 h-5 text-indigo-400" />,
      badge: 'Gemini',
    },
    { id: 'savings', label: 'Savings Goals', icon: <Target className="w-5 h-5 text-cyan-400" /> },
    { id: 'reports', label: 'Financial Reports', icon: <FileText className="w-5 h-5 text-amber-400" /> },
    { id: 'flask_code', label: 'Python Flask Code', icon: <Code2 className="w-5 h-5 text-blue-400" />, badge: 'College' },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 flex flex-col justify-between bg-slate-900/95 border-r border-slate-800/80 transition-all duration-300 ease-in-out ${
          collapsed ? 'w-20' : 'w-72'
        } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div>
          <div className="flex items-center justify-between h-20 px-5 border-b border-slate-800/70">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-emerald-500 p-0.5 shadow-md shadow-indigo-500/20 shrink-0 flex items-center justify-center">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
              {!collapsed && (
                <div className="flex flex-col truncate">
                  <span className="font-bold text-slate-100 text-base tracking-tight truncate">
                    Finance Advisor
                  </span>
                  <span className="text-[11px] font-medium text-emerald-400 uppercase tracking-wider">
                    AI Personal Bot
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={onToggleCollapse}
              className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1.5 overflow-y-auto max-h-[calc(100vh-16rem)]">
            {navItems.map((item) => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectView(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-medium transition-all group ${
                    active
                      ? 'bg-gradient-to-r from-violet-600/25 to-indigo-600/10 text-white border border-violet-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <div
                    className={`shrink-0 transition-transform group-hover:scale-105 ${
                      active ? 'scale-105' : ''
                    }`}
                  >
                    {item.icon}
                  </div>

                  {!collapsed && (
                    <div className="flex items-center justify-between w-full truncate">
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            item.badge === 'Gemini'
                              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card & Controls */}
        <div className="p-3 border-t border-slate-800/70 bg-slate-950/40">
          {user ? (
            <div className="space-y-2">
              <div
                onClick={onOpenProfile}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/70 cursor-pointer transition-colors group"
                title="Manage Profile"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-xs shrink-0 shadow-inner">
                  {user.name
                    ? user.name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()
                    : 'U'}
                </div>
                {!collapsed && (
                  <div className="flex flex-col truncate flex-1">
                    <span className="text-xs font-semibold text-slate-200 truncate group-hover:text-emerald-400 transition-colors">
                      {user.name}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate">{user.email}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={onOpenProfile}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                  title="Profile Settings"
                >
                  <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                  {!collapsed && <span>Settings</span>}
                </button>

                <button
                  onClick={onLogout}
                  className="flex items-center justify-center p-2 rounded-lg text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-2">
              <button
                onClick={onOpenProfile}
                className="w-full py-2 px-3 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
