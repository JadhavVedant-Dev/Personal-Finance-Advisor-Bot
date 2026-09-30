import React, { useState } from 'react';
import { Menu, Plus, RefreshCw, Calendar, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { User, ViewType } from '../types';

interface HeaderProps {
  currentView: ViewType;
  user: User | null;
  selectedMonth: string; // YYYY-MM or 'ALL'
  availableMonths: string[];
  onSelectMonth: (month: string) => void;
  onOpenMobileSidebar: () => void;
  onOpenAddIncome: () => void;
  onOpenAddExpense: () => void;
  onResetDemo: () => void;
  isResetting: boolean;
}

const VIEW_TITLES: Record<ViewType, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Financial Overview',
    subtitle: 'Real-time financial telemetry, cash flows, and AI budget surveillance',
  },
  income: {
    title: 'Income Management',
    subtitle: 'Track earning channels, active compensation, and investment dividends',
  },
  expenses: {
    title: 'Expense Management',
    subtitle: 'Audit outflows, categorize disbursements, and curb discretionary spend',
  },
  budget: {
    title: 'Budget Planner & Limits',
    subtitle: 'Set category thresholds, detect overspending, and enforce capital discipline',
  },
  advisor: {
    title: 'AI Financial Advisor (Gemini)',
    subtitle: 'Personalized budget architect, spending forensics, and intelligent dialogue',
  },
  savings: {
    title: 'Savings & Milestones',
    subtitle: 'Fund emergency reserves, long-term capital goals, and celebrate progress',
  },
  reports: {
    title: 'Financial Reports & Exports',
    subtitle: 'Monthly reconciliations, category analytics, and downloadable statements',
  },
  flask_code: {
    title: 'Python Flask Project Architecture',
    subtitle: 'Complete production code, SQLAlchemy models, Jinja2 templates & Ngrok setup',
  },
};

export const Header: React.FC<HeaderProps> = ({
  currentView,
  user,
  selectedMonth,
  availableMonths,
  onSelectMonth,
  onOpenMobileSidebar,
  onOpenAddIncome,
  onOpenAddExpense,
  onResetDemo,
  isResetting,
}) => {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const viewInfo = VIEW_TITLES[currentView] || VIEW_TITLES.dashboard;

  const formatMonthLabel = (m: string) => {
    if (m === 'ALL') return 'All Time Records';
    const [year, month] = m.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-20 px-4 md:px-8 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80">
      {/* Left: Mobile trigger & Titles */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg md:text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-300 bg-clip-text text-transparent font-extrabold">
                Personal Finance Advisor Bot
              </span>
              <span className="hidden md:inline-block text-slate-500 font-normal">/</span>
              <span className="hidden md:inline-block text-sm font-semibold text-slate-300 px-2 py-0.5 rounded-md bg-slate-800/80 border border-slate-700/60">
                {viewInfo.title}
              </span>
            </h1>
          </div>
          <p className="hidden sm:block text-xs text-slate-400 mt-0.5">
            {viewInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Controls & Actions */}
      <div className="flex items-center gap-2.5">
        {/* Month Selector Filter */}
        <div className="relative flex items-center">
          <Calendar className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
          <select
            value={selectedMonth}
            onChange={(e) => onSelectMonth(e.target.value)}
            className="pl-8 pr-3 py-2 text-xs font-medium bg-slate-800/90 text-slate-200 border border-slate-700/80 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer hover:bg-slate-800 transition-colors"
          >
            <option value="ALL">All Time</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>

        {/* Demo Data Reset Button */}
        <button
          onClick={onResetDemo}
          disabled={isResetting}
          title="Restore sample demo data"
          className="hidden md:flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/60 rounded-xl transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
          <span>Reset Demo</span>
        </button>

        {/* Quick Add Button Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Transaction</span>
          </button>

          {showAddMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowAddMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                <button
                  onClick={() => {
                    setShowAddMenu(false);
                    onOpenAddIncome();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-emerald-500/10 rounded-lg transition-colors group"
                >
                  <div className="p-1 rounded-md bg-emerald-500/20 text-emerald-400 group-hover:scale-110 transition-transform">
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  </div>
                  <span>Record Income</span>
                </button>

                <button
                  onClick={() => {
                    setShowAddMenu(false);
                    onOpenAddExpense();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-rose-500/10 rounded-lg transition-colors group"
                >
                  <div className="p-1 rounded-md bg-rose-500/20 text-rose-400 group-hover:scale-110 transition-transform">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                  <span>Log Expense</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Currency Pill */}
        <div className="hidden lg:flex items-center px-2.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs font-mono text-emerald-400">
          {user?.currency || '$'}
        </div>
      </div>
    </header>
  );
};
