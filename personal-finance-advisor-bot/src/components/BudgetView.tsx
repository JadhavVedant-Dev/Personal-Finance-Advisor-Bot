import React, { useState, useMemo } from 'react';
import {
  PieChart,
  Plus,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  Trash2,
  Edit2,
  Sparkles,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { Budget, FinancialData, ViewType } from '../types';

interface BudgetViewProps {
  data: FinancialData;
  selectedMonth: string;
  onSaveBudget: (budget: { category: string; allocatedAmount: number; month?: string }) => Promise<void>;
  onUpdateBudget: (id: string, budget: { allocatedAmount: number; category?: string }) => Promise<void>;
  onDeleteBudget: (id: string) => Promise<void>;
  onNavigate: (view: ViewType) => void;
}

const DEFAULT_CATEGORIES = [
  'Food',
  'Housing',
  'Transportation',
  'Bills',
  'Entertainment',
  'Shopping',
  'Healthcare',
  'Education',
  'Travel',
  'Other',
];

export const BudgetView: React.FC<BudgetViewProps> = ({
  data,
  selectedMonth,
  onSaveBudget,
  onUpdateBudget,
  onDeleteBudget,
  onNavigate,
}) => {
  const currency = data.user?.currency || '$';
  const effectiveMonth = selectedMonth === 'ALL' ? new Date().toISOString().substring(0, 7) : selectedMonth;

  // Active budgets for the selected month
  const activeBudgets = useMemo(() => {
    return data.budgets.filter((b) => b.month === effectiveMonth || selectedMonth === 'ALL');
  }, [data.budgets, effectiveMonth, selectedMonth]);

  // Expenses for the month
  const monthExpenses = useMemo(() => {
    return data.expenses.filter((e) => selectedMonth === 'ALL' || e.date.startsWith(effectiveMonth));
  }, [data.expenses, effectiveMonth, selectedMonth]);

  // Spent per category map
  const spentPerCategory = useMemo(() => {
    const map: Record<string, number> = {};
    monthExpenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return map;
  }, [monthExpenses]);

  // Budget calculations
  const totalAllocated = useMemo(
    () => activeBudgets.reduce((acc, b) => acc + b.allocatedAmount, 0),
    [activeBudgets]
  );

  const totalSpent = useMemo(
    () => monthExpenses.reduce((acc, e) => acc + e.amount, 0),
    [monthExpenses]
  );

  const totalRemaining = Math.max(0, totalAllocated - totalSpent);
  const totalUtilization = totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [category, setCategory] = useState('Food');
  const [allocatedAmount, setAllocatedAmount] = useState('');
  const [month, setMonth] = useState(effectiveMonth);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Overspending alerts
  const overspentBudgets = useMemo(() => {
    return activeBudgets
      .map((b) => {
        const spent = spentPerCategory[b.category] || 0;
        const pct = b.allocatedAmount > 0 ? Math.round((spent / b.allocatedAmount) * 100) : 0;
        return {
          ...b,
          spent,
          percentage: pct,
          overAmount: spent - b.allocatedAmount,
        };
      })
      .filter((b) => b.percentage >= 85);
  }, [activeBudgets, spentPerCategory]);

  const handleOpenEdit = (b: Budget) => {
    setEditingBudget(b);
    setCategory(b.category);
    setAllocatedAmount(b.allocatedAmount.toString());
    setMonth(b.month);
    setIsModalOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingBudget(null);
    setCategory('Food');
    setAllocatedAmount('');
    setMonth(effectiveMonth);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(allocatedAmount);
    if (isNaN(val) || val < 0) {
      setErrorMsg('Please specify a valid non-negative allocation amount.');
      return;
    }
    if (!category) {
      setErrorMsg('Category is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      if (editingBudget) {
        await onUpdateBudget(editingBudget.id, {
          allocatedAmount: val,
          category,
        });
      } else {
        await onSaveBudget({
          category,
          allocatedAmount: val,
          month,
        });
      }
      setIsModalOpen(false);
      setEditingBudget(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Allocated Budget</span>
            <PieChart className="w-4 h-4 text-violet-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-violet-400">
            {currency}{totalAllocated.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Across {activeBudgets.length} category caps
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Realized Outflows</span>
            <TrendingDown className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-rose-400">
            {currency}{totalSpent.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Total spending recorded
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Remaining Budget Cushion</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-emerald-400">
            {currency}{totalRemaining.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {totalAllocated > totalSpent ? 'Within monthly boundaries' : 'Budget exhausted'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Aggregate Utilization</span>
            <span className="font-mono text-xs font-bold text-slate-200">{totalUtilization}%</span>
          </div>
          <div className="mt-2">
            <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${Math.min(100, totalUtilization)}%` }}
                className={`h-full rounded-full transition-all duration-500 ${
                  totalUtilization > 100
                    ? 'bg-rose-500'
                    : totalUtilization >= 85
                    ? 'bg-amber-400'
                    : 'bg-emerald-500'
                }`}
              />
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            {totalUtilization > 100 ? 'Overspending detected' : `${100 - totalUtilization}% margin remaining`}
          </div>
        </div>
      </div>

      {/* Overspending Alerts Section */}
      {overspentBudgets.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 shadow-lg">
          <div className="flex items-center gap-2.5 mb-2">
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
            <h4 className="text-sm font-bold text-rose-300">
              Budget Overspend & Vulnerability Alert ({overspentBudgets.length} Categories)
            </h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
            {overspentBudgets.map((b) => (
              <div
                key={b.id}
                className="p-3 rounded-xl bg-slate-900/80 border border-rose-500/20 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">{b.category}</span>
                  <span className="font-semibold text-rose-400 font-mono">
                    {b.percentage >= 100 ? `+${currency}${b.overAmount.toLocaleString()} Over` : `${b.percentage}% Used`}
                  </span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Spent {currency}{b.spent.toLocaleString()} of {currency}{b.allocatedAmount.toLocaleString()} allocated ceiling.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Budget Generator Callout Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-violet-950/70 via-slate-900 to-indigo-950/70 border border-violet-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-violet-600/20 text-violet-400 border border-violet-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-100">
              Optimize with Gemini AI Budget Generator
            </h4>
            <p className="text-xs text-slate-400">
              Need help structuring allocations? Let Gemini synthesize a 50/30/20 plan based on your income.
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('advisor')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors shrink-0"
        >
          <span>Open AI Budget Architect</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Category Budgets Grid */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/70">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Category Budgets</h3>
            <p className="text-xs text-slate-400">Assigned expenditure limits for {effectiveMonth}</p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 shadow-md shadow-violet-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Set Category Budget</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeBudgets.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-400 text-xs">
              No category budgets set for this month. Click "Set Category Budget" to define spending limits.
            </div>
          ) : (
            activeBudgets.map((b) => {
              const spent = spentPerCategory[b.category] || 0;
              const pct = b.allocatedAmount > 0 ? Math.round((spent / b.allocatedAmount) * 100) : 0;
              const remaining = Math.max(0, b.allocatedAmount - spent);
              const isOver = spent > b.allocatedAmount;

              return (
                <div
                  key={b.id}
                  className={`p-4 rounded-xl bg-slate-800/50 border transition-all ${
                    isOver
                      ? 'border-rose-500/40 hover:border-rose-500/60'
                      : pct >= 85
                      ? 'border-amber-500/40 hover:border-amber-500/60'
                      : 'border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-slate-200 text-sm">{b.category}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(b)}
                        className="p-1 rounded text-slate-400 hover:text-slate-200 transition-colors"
                        title="Edit limit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteBudget(b.id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete budget"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between text-xs font-mono">
                      <span className="text-slate-400">Spent:</span>
                      <span className={`font-bold ${isOver ? 'text-rose-400' : 'text-slate-200'}`}>
                        {currency}{spent.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between text-xs font-mono">
                      <span className="text-slate-400">Budget Limit:</span>
                      <span className="text-slate-300 font-semibold">{currency}{b.allocatedAmount.toLocaleString()}</span>
                    </div>

                    <div className="flex items-baseline justify-between text-xs font-mono">
                      <span className="text-slate-400">{isOver ? 'Over budget by:' : 'Remaining cushion:'}</span>
                      <span className={isOver ? 'text-rose-400 font-bold' : 'text-emerald-400 font-semibold'}>
                        {isOver ? `+${currency}${(spent - b.allocatedAmount).toLocaleString()}` : `${currency}${remaining.toLocaleString()}`}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden mt-2">
                      <div
                        style={{ width: `${Math.min(100, pct)}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOver ? 'bg-rose-500' : pct >= 85 ? 'bg-amber-400' : 'bg-emerald-500'
                        }`}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className={isOver ? 'text-rose-400 font-semibold' : 'text-slate-400'}>
                        {pct}% utilized
                      </span>
                      <span className="text-slate-500">{b.month}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add / Edit Budget Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-violet-500/15 text-violet-400">
                  <PieChart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    {editingBudget ? 'Edit Category Budget' : 'Set Category Budget'}
                  </h3>
                  <p className="text-xs text-slate-400">Configure monthly spending ceiling</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500"
                >
                  {DEFAULT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Allocated Limit ({currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 font-mono text-sm">
                    {currency}
                  </span>
                  <input
                    type="number"
                    step="10"
                    placeholder="e.g. 500"
                    required
                    value={allocatedAmount}
                    onChange={(e) => setAllocatedAmount(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Target Month (YYYY-MM)
                </label>
                <input
                  type="month"
                  required
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 shadow-md shadow-violet-600/20 disabled:opacity-50 transition-all"
                >
                  {isSubmitting ? 'Saving...' : editingBudget ? 'Update Budget' : 'Save Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
