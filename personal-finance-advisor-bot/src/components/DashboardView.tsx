import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  CreditCard,
  Wallet,
  PiggyBank,
  PieChart,
  Percent,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Bot,
  ExternalLink,
  ChevronRight,
  Clock,
  Trash2,
  Calendar,
} from 'lucide-react';
import { FinancialData, Income, Expense, ViewType } from '../types';

interface DashboardViewProps {
  data: FinancialData;
  selectedMonth: string;
  onNavigate: (view: ViewType) => void;
  onDeleteIncome: (id: string) => void;
  onDeleteExpense: (id: string) => void;
  onOpenAddIncome: () => void;
  onOpenAddExpense: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  data,
  selectedMonth,
  onNavigate,
  onDeleteIncome,
  onDeleteExpense,
  onOpenAddIncome,
  onOpenAddExpense,
}) => {
  const currency = data.user?.currency || '$';

  // Filter incomes and expenses based on selectedMonth ('ALL' or 'YYYY-MM')
  const filteredIncomes = useMemo(() => {
    if (selectedMonth === 'ALL') return data.incomes;
    return data.incomes.filter((i) => i.date.startsWith(selectedMonth));
  }, [data.incomes, selectedMonth]);

  const filteredExpenses = useMemo(() => {
    if (selectedMonth === 'ALL') return data.expenses;
    return data.expenses.filter((e) => e.date.startsWith(selectedMonth));
  }, [data.expenses, selectedMonth]);

  // Key metric calculations
  const totalIncome = useMemo(
    () => filteredIncomes.reduce((acc, i) => acc + i.amount, 0),
    [filteredIncomes]
  );

  const totalExpenses = useMemo(
    () => filteredExpenses.reduce((acc, e) => acc + e.amount, 0),
    [filteredExpenses]
  );

  const remainingBalance = totalIncome - totalExpenses;

  const totalSavings = useMemo(() => {
    // Sum of all savings goals current amount or contributions
    const goalsSum = data.savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0);
    return goalsSum > 0 ? goalsSum : Math.max(0, remainingBalance);
  }, [data.savingsGoals, remainingBalance]);

  const monthlyBudget = useMemo(() => {
    if (selectedMonth !== 'ALL') {
      const bSum = data.budgets
        .filter((b) => b.month === selectedMonth)
        .reduce((acc, b) => acc + b.allocatedAmount, 0);
      if (bSum > 0) return bSum;
    }
    const defaultSum = data.budgets.reduce((acc, b) => acc + b.allocatedAmount, 0);
    return defaultSum > 0 ? defaultSum : data.user?.monthlyBudgetLimit || 4000;
  }, [data.budgets, selectedMonth, data.user]);

  const savingsPercentage = useMemo(() => {
    if (totalIncome <= 0) return 0;
    const rate = ((remainingBalance) / totalIncome) * 100;
    return Math.max(-100, Math.min(100, Math.round(rate * 10) / 10));
  }, [totalIncome, remainingBalance]);

  // Category breakdown for pie chart
  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    filteredExpenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const total = sorted.reduce((acc, curr) => acc + curr[1], 0);

    const colors = [
      '#8B5CF6', // violet
      '#EC4899', // pink
      '#3B82F6', // blue
      '#10B981', // emerald
      '#F59E0B', // amber
      '#06B6D4', // cyan
      '#EF4444', // red
      '#6366F1', // indigo
      '#64748B', // slate
    ];

    return sorted.map(([cat, amount], idx) => ({
      category: cat,
      amount,
      percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
      color: colors[idx % colors.length],
    }));
  }, [filteredExpenses]);

  // Monthly Income vs Expenses historical comparison (last 6 months)
  const monthlyTimeline = useMemo(() => {
    const monthsMap: Record<string, { income: number; expense: number }> = {};

    // Collect all unique months from both incomes and expenses
    [...data.incomes, ...data.expenses].forEach((item) => {
      const m = item.date.substring(0, 7);
      if (!monthsMap[m]) monthsMap[m] = { income: 0, expense: 0 };
    });

    data.incomes.forEach((i) => {
      const m = i.date.substring(0, 7);
      if (monthsMap[m]) monthsMap[m].income += i.amount;
    });

    data.expenses.forEach((e) => {
      const m = e.date.substring(0, 7);
      if (monthsMap[m]) monthsMap[m].expense += e.amount;
    });

    const sortedMonths = Object.keys(monthsMap).sort().slice(-6);
    if (sortedMonths.length === 0) {
      const cur = new Date().toISOString().substring(0, 7);
      return [{ month: cur, label: 'Current', income: 5200, expense: 3100, savings: 2100 }];
    }

    return sortedMonths.map((m) => {
      const [year, month] = m.split('-');
      const d = new Date(parseInt(year), parseInt(month) - 1, 1);
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      const inc = monthsMap[m].income;
      const exp = monthsMap[m].expense;
      return {
        month: m,
        label,
        income: inc,
        expense: exp,
        savings: inc - exp,
      };
    });
  }, [data.incomes, data.expenses]);

  // Budget Utilization
  const budgetUtilization = useMemo(() => {
    const activeBudgets = selectedMonth === 'ALL'
      ? data.budgets
      : data.budgets.filter((b) => b.month === selectedMonth);

    // Group by category if duplicates
    const catMap: Record<string, { allocated: number; spent: number }> = {};
    activeBudgets.forEach((b) => {
      if (!catMap[b.category]) catMap[b.category] = { allocated: 0, spent: 0 };
      catMap[b.category].allocated += b.allocatedAmount;
    });

    filteredExpenses.forEach((e) => {
      if (catMap[e.category]) {
        catMap[e.category].spent += e.amount;
      }
    });

    return Object.entries(catMap).map(([category, vals]) => {
      const pct = vals.allocated > 0 ? Math.round((vals.spent / vals.allocated) * 100) : 0;
      let status: 'safe' | 'warning' | 'exceeded' = 'safe';
      if (pct >= 100) status = 'exceeded';
      else if (pct >= 85) status = 'warning';

      return {
        category,
        allocated: vals.allocated,
        spent: vals.spent,
        percentage: pct,
        remaining: Math.max(0, vals.allocated - vals.spent),
        status,
      };
    }).sort((a, b) => b.percentage - a.percentage);
  }, [data.budgets, filteredExpenses, selectedMonth]);

  // Combined Recent Transactions (latest 6)
  const recentTransactions = useMemo(() => {
    const list: Array<{
      id: string;
      type: 'income' | 'expense';
      amount: number;
      categoryOrSource: string;
      date: string;
      description: string;
      paymentMethod?: string;
    }> = [];

    filteredIncomes.forEach((i) => {
      list.push({
        id: i.id,
        type: 'income',
        amount: i.amount,
        categoryOrSource: i.source,
        date: i.date,
        description: i.description,
      });
    });

    filteredExpenses.forEach((e) => {
      list.push({
        id: e.id,
        type: 'expense',
        amount: e.amount,
        categoryOrSource: e.category,
        date: e.date,
        description: e.description,
        paymentMethod: e.paymentMethod,
      });
    });

    return list
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 7);
  }, [filteredIncomes, filteredExpenses]);

  // Hover state for interactive pie slices
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // SVG pie chart path generator
  const piePaths = useMemo(() => {
    if (categoryBreakdown.length === 0) return [];
    const total = categoryBreakdown.reduce((sum, item) => sum + item.amount, 0);
    if (total === 0) return [];

    let accumulatedAngle = 0;
    return categoryBreakdown.map((item) => {
      const sliceAngle = (item.amount / total) * 360;
      const startAngle = accumulatedAngle;
      const endAngle = accumulatedAngle + sliceAngle;
      accumulatedAngle += sliceAngle;

      const startRad = ((startAngle - 90) * Math.PI) / 180;
      const endRad = ((endAngle - 90) * Math.PI) / 180;

      const cx = 100;
      const cy = 100;
      const r = 80;
      const innerR = 50;

      const x1 = cx + r * Math.cos(startRad);
      const y1 = cy + r * Math.sin(startRad);
      const x2 = cx + r * Math.cos(endRad);
      const y2 = cy + r * Math.sin(endRad);

      const ix1 = cx + innerR * Math.cos(endRad);
      const iy1 = cy + innerR * Math.sin(endRad);
      const ix2 = cx + innerR * Math.cos(startRad);
      const iy2 = cy + innerR * Math.sin(startRad);

      const largeArcFlag = sliceAngle > 180 ? 1 : 0;

      const d = [
        `M ${x1} ${y1}`,
        `A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
        `L ${ix1} ${iy1}`,
        `A ${innerR} ${innerR} 0 ${largeArcFlag} 0 ${ix2} ${iy2}`,
        'Z',
      ].join(' ');

      return {
        ...item,
        d,
      };
    });
  }, [categoryBreakdown]);

  // Max value for bar chart scaling
  const maxBarValue = useMemo(() => {
    const highest = Math.max(
      ...monthlyTimeline.map((m) => Math.max(m.income, m.expense)),
      1000
    );
    return Math.ceil(highest / 1000) * 1000;
  }, [monthlyTimeline]);

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------------- */}
      {/* 1. TOP 6 SUMMARY CARDS                                        */}
      {/* ------------------------------------------------------------- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Card 1: Total Income */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Income</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-xl font-bold font-mono text-slate-100 tabular-nums">
              {currency}{totalIncome.toLocaleString()}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[11px] text-emerald-400">
              <ArrowUpRight className="w-3 h-3" />
              <span>{filteredIncomes.length} inflow entries</span>
            </div>
          </div>
        </div>

        {/* Card 2: Total Expenses */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg relative overflow-hidden group hover:border-rose-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Expenses</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 group-hover:scale-110 transition-transform">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-xl font-bold font-mono text-slate-100 tabular-nums">
              {currency}{totalExpenses.toLocaleString()}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[11px] text-rose-400">
              <ArrowDownRight className="w-3 h-3" />
              <span>{filteredExpenses.length} disbursements</span>
            </div>
          </div>
        </div>

        {/* Card 3: Remaining Balance */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg relative overflow-hidden group hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Remaining Balance</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className={`text-xl font-bold font-mono tabular-nums ${remainingBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {remainingBalance < 0 ? '-' : ''}{currency}{Math.abs(remainingBalance).toLocaleString()}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-400">
              <span>{remainingBalance >= 0 ? 'Positive net surplus' : 'Deficit alert'}</span>
            </div>
          </div>
        </div>

        {/* Card 4: Total Savings */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg relative overflow-hidden group hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Savings</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 group-hover:scale-110 transition-transform">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-xl font-bold font-mono text-slate-100 tabular-nums">
              {currency}{totalSavings.toLocaleString()}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[11px] text-cyan-400">
              <span>{data.savingsGoals.length} milestone goals</span>
            </div>
          </div>
        </div>

        {/* Card 5: Monthly Budget */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg relative overflow-hidden group hover:border-violet-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Monthly Budget</span>
            <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400 group-hover:scale-110 transition-transform">
              <PieChart className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-xl font-bold font-mono text-slate-100 tabular-nums">
              {currency}{monthlyBudget.toLocaleString()}
            </div>
            <div className="flex items-center gap-1 mt-1 text-[11px] text-violet-400">
              <span>{Math.round((totalExpenses / (monthlyBudget || 1)) * 100)}% utilized</span>
            </div>
          </div>
        </div>

        {/* Card 6: Savings Percentage */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Savings Percentage</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className={`text-xl font-bold font-mono tabular-nums ${savingsPercentage >= 20 ? 'text-emerald-400' : savingsPercentage >= 0 ? 'text-amber-400' : 'text-rose-400'}`}>
              {savingsPercentage}%
            </div>
            <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-400">
              <span>Target: 20%+</span>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. AI FINANCIAL RECOMMENDATION CARD                           */}
      {/* ------------------------------------------------------------- */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-violet-950/60 via-slate-900 to-indigo-950/60 border border-violet-500/30 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-md shadow-violet-500/20 shrink-0">
              <Sparkles className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                  Gemini AI Financial Intelligence
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Live Context
                </span>
              </div>
              <h3 className="text-base font-semibold text-slate-100 mt-1">
                {savingsPercentage >= 20
                  ? `Exceptional cash flow velocity (${savingsPercentage}% savings rate)! You are primed to accelerate your goals.`
                  : totalExpenses > totalIncome
                  ? `Deficit Detected: Disbursements exceed recorded earnings this cycle by ${currency}${Math.abs(remainingBalance).toLocaleString()}.`
                  : `Solid savings margin of ${savingsPercentage}%. Optimize your dining & shopping to reach the 25% accelerator bracket.`}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Based on your {filteredExpenses.length} transactions totaling {currency}{totalExpenses.toLocaleString()}.
                {categoryBreakdown[0] ? ` Your top expenditure center is ${categoryBreakdown[0].category} (${categoryBreakdown[0].percentage}%).` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('advisor')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-indigo-600/20 transition-all"
            >
              <Bot className="w-4 h-4 text-emerald-400" />
              <span>Launch AI Advisor</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 3. VISUALIZATIONS: Bar Chart & Donut Chart                     */}
      {/* ------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Income vs Expenses Bar Chart (7 Cols) */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/70">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Monthly Cash Inflow vs Outflow</h3>
              <p className="text-xs text-slate-400">Comparison of earnings and disbursements across months</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-500"></span>
                <span className="text-slate-300">Income</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-rose-500"></span>
                <span className="text-slate-300">Expenses</span>
              </div>
            </div>
          </div>

          {/* Interactive SVG Bar Chart */}
          <div className="pt-6 pb-2">
            <div className="h-64 flex items-end justify-between gap-3 sm:gap-6 px-2">
              {monthlyTimeline.map((item) => {
                const incHeight = Math.max(8, Math.round((item.income / maxBarValue) * 200));
                const expHeight = Math.max(8, Math.round((item.expense / maxBarValue) * 200));
                return (
                  <div key={item.month} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="w-full flex items-end justify-center gap-1.5 sm:gap-2 h-52">
                      {/* Income Bar */}
                      <div className="relative flex flex-col items-center flex-1 max-w-[28px]">
                        <div
                          style={{ height: `${incHeight}px` }}
                          className="w-full rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-400 group-hover:brightness-110 transition-all shadow-sm shadow-emerald-500/20"
                        />
                        <div className="absolute -top-7 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity bg-slate-950 text-emerald-400 text-[10px] font-mono px-1.5 py-0.5 rounded border border-slate-800 whitespace-nowrap z-20">
                          {currency}{item.income.toLocaleString()}
                        </div>
                      </div>

                      {/* Expense Bar */}
                      <div className="relative flex flex-col items-center flex-1 max-w-[28px]">
                        <div
                          style={{ height: `${expHeight}px` }}
                          className="w-full rounded-t-lg bg-gradient-to-t from-rose-600 to-rose-400 group-hover:brightness-110 transition-all shadow-sm shadow-rose-500/20"
                        />
                        <div className="absolute -top-7 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity bg-slate-950 text-rose-400 text-[10px] font-mono px-1.5 py-0.5 rounded border border-slate-800 whitespace-nowrap z-20">
                          {currency}{item.expense.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <span className="text-[11px] font-medium text-slate-400 group-hover:text-slate-200">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Expense Category Donut / Pie Chart (5 Cols) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/70">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Category Expense Share</h3>
              <p className="text-xs text-slate-400">Distribution of expenditures by category</p>
            </div>
            <button
              onClick={() => onNavigate('expenses')}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-4">
            {/* SVG Donut */}
            <div className="relative w-44 h-44 shrink-0">
              <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
                {piePaths.map((slice) => {
                  const isHovered = hoveredCategory === slice.category;
                  return (
                    <path
                      key={slice.category}
                      d={slice.d}
                      fill={slice.color}
                      className="cursor-pointer transition-all duration-200 hover:opacity-90"
                      style={{
                        transform: isHovered ? 'scale(1.04)' : 'scale(1)',
                        transformOrigin: '100px 100px',
                      }}
                      onMouseEnter={() => setHoveredCategory(slice.category)}
                      onMouseLeave={() => setHoveredCategory(null)}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">Total</span>
                <span className="text-sm font-bold font-mono text-slate-100">
                  {currency}{totalExpenses.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Category Legend */}
            <div className="flex-1 w-full space-y-2 max-h-48 overflow-y-auto pr-1">
              {categoryBreakdown.slice(0, 6).map((cat) => (
                <div
                  key={cat.category}
                  onMouseEnter={() => setHoveredCategory(cat.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  className={`flex items-center justify-between p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    hoveredCategory === cat.category ? 'bg-slate-800' : 'hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-slate-300 truncate font-medium">{cat.category}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono shrink-0">
                    <span className="text-slate-200 font-semibold">{currency}{cat.amount.toLocaleString()}</span>
                    <span className="text-slate-400 text-[11px] w-7 text-right">{cat.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 4. BUDGET UTILIZATION & SAVINGS LINE CHART                    */}
      {/* ------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Budget Utilization Progress Bars (6 Cols) */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/70">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Category Budget Utilization</h3>
              <p className="text-xs text-slate-400">Current spending compared to monthly allocated ceiling</p>
            </div>
            <button
              onClick={() => onNavigate('budget')}
              className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1"
            >
              <span>Manage Budgets</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="mt-4 space-y-4 max-h-72 overflow-y-auto pr-1">
            {budgetUtilization.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                No active category budgets configured. Click "Manage Budgets" to create budget caps.
              </div>
            ) : (
              budgetUtilization.map((b) => (
                <div key={b.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-200">{b.category}</span>
                      {b.status === 'exceeded' && (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          Exceeded (+{b.percentage - 100}%)
                        </span>
                      )}
                      {b.status === 'warning' && (
                        <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                          Near Cap ({b.percentage}%)
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-slate-300">
                      <span className="font-semibold text-slate-100">{currency}{b.spent.toLocaleString()}</span>
                      <span className="text-slate-500"> / {currency}{b.allocated.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${Math.min(100, b.percentage)}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        b.status === 'exceeded'
                          ? 'bg-rose-500'
                          : b.status === 'warning'
                          ? 'bg-amber-400'
                          : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Monthly Net Savings Trend Line Chart (6 Cols) */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/70">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Monthly Net Savings Trend</h3>
              <p className="text-xs text-slate-400">Capital surplus trajectory over the past cycles</p>
            </div>
            <button
              onClick={() => onNavigate('savings')}
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              <span>Savings Hub</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {/* SVG Trend Line */}
          <div className="pt-4 pb-2">
            <div className="h-56 relative">
              <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="savingsGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal reference grid lines */}
                <line x1="0" y1="50" x2="500" y2="50" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.8" />
                <line x1="0" y1="100" x2="500" y2="100" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.8" />
                <line x1="0" y1="150" x2="500" y2="150" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.8" />

                {/* Generate Points */}
                {(() => {
                  const points = monthlyTimeline.map((item, idx) => {
                    const x = 40 + idx * ((500 - 80) / Math.max(1, monthlyTimeline.length - 1));
                    // Scale savings between -1000 and 4000
                    const y = Math.max(20, Math.min(180, 180 - (item.savings / 3500) * 150));
                    return { x, y, item };
                  });

                  if (points.length === 0) return null;

                  const pathD = points.reduce((acc, p, idx) => {
                    return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
                  }, '');

                  const areaD = `${pathD} L ${points[points.length - 1].x} 190 L ${points[0].x} 190 Z`;

                  return (
                    <>
                      <path d={areaD} fill="url(#savingsGrad)" />
                      <path d={pathD} fill="none" stroke="#06B6D4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      {points.map((p, idx) => (
                        <g key={idx}>
                          <circle cx={p.x} cy={p.y} r="5" fill="#0F172A" stroke="#06B6D4" strokeWidth="2.5" />
                          <text
                            x={p.x}
                            y={p.y - 10}
                            fill="#E2E8F0"
                            fontSize="10"
                            fontFamily="monospace"
                            textAnchor="middle"
                          >
                            {currency}{p.item.savings.toLocaleString()}
                          </text>
                          <text
                            x={p.x}
                            y={198}
                            fill="#94A3B8"
                            fontSize="10"
                            textAnchor="middle"
                          >
                            {p.item.label}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 5. RECENT TRANSACTIONS TABLE                                  */}
      {/* ------------------------------------------------------------- */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/70">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Recent Transactions</h3>
            <p className="text-xs text-slate-400">Latest recorded income inflows and expense disbursements</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenAddIncome}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-colors"
            >
              <ArrowDownRight className="w-3.5 h-3.5" />
              <span>Income</span>
            </button>
            <button
              onClick={onOpenAddExpense}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Expense</span>
            </button>
          </div>
        </div>

        <div className="mt-3 overflow-x-auto">
          {recentTransactions.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-400">
              No recent transactions recorded for this period. Click the buttons above to log transactions.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/60 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Category / Source</th>
                  <th className="py-3 px-3">Description</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Method</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs">
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={`p-1.5 rounded-lg ${
                            tx.type === 'income'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-rose-500/15 text-rose-400'
                          }`}
                        >
                          {tx.type === 'income' ? (
                            <ArrowDownRight className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <span className="font-semibold text-slate-200 capitalize">
                          {tx.type}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3 font-medium text-slate-300">
                      {tx.categoryOrSource}
                    </td>

                    <td className="py-3 px-3 text-slate-400 max-w-xs truncate">
                      {tx.description || '-'}
                    </td>

                    <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                      {tx.date}
                    </td>

                    <td className="py-3 px-3 text-slate-400">
                      {tx.paymentMethod ? (
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-slate-300">
                          {tx.paymentMethod}
                        </span>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-bold">
                      <span className={tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}>
                        {tx.type === 'income' ? '+' : '-'}{currency}{tx.amount.toLocaleString()}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => {
                          if (tx.type === 'income') onDeleteIncome(tx.id);
                          else onDeleteExpense(tx.id);
                        }}
                        className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                        title="Delete transaction"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
