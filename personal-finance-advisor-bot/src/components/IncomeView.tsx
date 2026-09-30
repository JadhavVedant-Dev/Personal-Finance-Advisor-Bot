import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  Calendar,
  DollarSign,
  ArrowDownRight,
  Briefcase,
  Layers,
} from 'lucide-react';
import { Income, FinancialData } from '../types';

interface IncomeViewProps {
  data: FinancialData;
  selectedMonth: string;
  onAddIncome: (income: Omit<Income, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  onUpdateIncome: (id: string, income: Partial<Income>) => Promise<void>;
  onDeleteIncome: (id: string) => Promise<void>;
  isOpenAddModal: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
}

const DEFAULT_SOURCES = ['Salary', 'Freelance', 'Investments', 'Business', 'Bonus', 'Rental', 'Gifts', 'Other'];

export const IncomeView: React.FC<IncomeViewProps> = ({
  data,
  selectedMonth,
  onAddIncome,
  onUpdateIncome,
  onDeleteIncome,
  isOpenAddModal,
  onCloseAddModal,
  onOpenAddModal,
}) => {
  const currency = data.user?.currency || '$';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSourceFilter, setSelectedSourceFilter] = useState('ALL');

  // Edit State
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);

  // Form State
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('Salary');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Reset Form
  const resetForm = () => {
    setAmount('');
    setSource('Salary');
    setDate(new Date().toISOString().substring(0, 10));
    setDescription('');
    setEditingIncome(null);
    setErrorMsg('');
  };

  const handleOpenEdit = (inc: Income) => {
    setEditingIncome(inc);
    setAmount(inc.amount.toString());
    setSource(inc.source);
    setDate(inc.date);
    setDescription(inc.description || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Please enter a valid positive income amount.');
      return;
    }
    if (!source) {
      setErrorMsg('Please select an income source.');
      return;
    }
    if (!date) {
      setErrorMsg('Please select a date.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      if (editingIncome) {
        await onUpdateIncome(editingIncome.id, {
          amount: numAmount,
          source,
          date,
          description,
        });
        setEditingIncome(null);
      } else {
        await onAddIncome({
          amount: numAmount,
          source,
          date,
          description,
        });
        onCloseAddModal();
      }
      resetForm();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered Incomes
  const filteredIncomes = useMemo(() => {
    return data.incomes.filter((inc) => {
      const matchesMonth = selectedMonth === 'ALL' || inc.date.startsWith(selectedMonth);
      const matchesSource = selectedSourceFilter === 'ALL' || inc.source.toLowerCase() === selectedSourceFilter.toLowerCase();
      const matchesSearch =
        !searchTerm.trim() ||
        inc.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (inc.description && inc.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        inc.amount.toString().includes(searchTerm);
      return matchesMonth && matchesSource && matchesSearch;
    });
  }, [data.incomes, selectedMonth, selectedSourceFilter, searchTerm]);

  // Aggregate stats
  const totalIncome = useMemo(
    () => filteredIncomes.reduce((acc, curr) => acc + curr.amount, 0),
    [filteredIncomes]
  );

  const averageIncome = useMemo(() => {
    return filteredIncomes.length > 0 ? Math.round(totalIncome / filteredIncomes.length) : 0;
  }, [filteredIncomes, totalIncome]);

  const topSource = useMemo(() => {
    const map: Record<string, number> = {};
    filteredIncomes.forEach((i) => {
      map[i.source] = (map[i.source] || 0) + i.amount;
    });
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
    return sorted[0] ? { name: sorted[0][0], amount: sorted[0][1] } : null;
  }, [filteredIncomes]);

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Income ({selectedMonth === 'ALL' ? 'All Time' : selectedMonth})</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-emerald-400">
            {currency}{totalIncome.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {filteredIncomes.length} inflow transactions
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Average per Inflow</span>
            <DollarSign className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-100">
            {currency}{averageIncome.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">Per recorded transaction</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Primary Earning Channel</span>
            <Briefcase className="w-4 h-4 text-violet-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-100 truncate">
            {topSource ? topSource.name : 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {topSource ? `${currency}${topSource.amount.toLocaleString()} generated` : 'No records'}
          </div>
        </div>
      </div>

      {/* Main Income Management Table Container */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
        {/* Controls Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/70">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search description, source, or amount..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-800/80 border border-slate-700/80 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Filter by Source */}
            <div className="relative">
              <select
                value={selectedSourceFilter}
                onChange={(e) => setSelectedSourceFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-800/80 border border-slate-700/80 rounded-xl text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="ALL">All Sources</option>
                {DEFAULT_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                resetForm();
                onOpenAddModal();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Record Income</span>
            </button>
          </div>
        </div>

        {/* Income History Table */}
        <div className="mt-4 overflow-x-auto">
          {filteredIncomes.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No income entries found matching your query. Record a new income stream using the button above.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/60 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Source Channel</th>
                  <th className="py-3 px-3">Description</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs">
                {filteredIncomes.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="py-3 px-3 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                      {inc.date}
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span className="p-1 rounded bg-emerald-500/10 text-emerald-400">
                          <ArrowDownRight className="w-3 h-3" />
                        </span>
                        <span className="font-semibold text-slate-200">{inc.source}</span>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-slate-400 max-w-sm truncate">
                      {inc.description || '-'}
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                      +{currency}{inc.amount.toLocaleString()}
                    </td>

                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(inc)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                          title="Edit income"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteIncome(inc.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                          title="Delete income"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add / Edit Income Modal */}
      {(isOpenAddModal || editingIncome) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    {editingIncome ? 'Edit Income Record' : 'Record New Income'}
                  </h3>
                  <p className="text-xs text-slate-400">Log an earning or capital receipt</p>
                </div>
              </div>
              <button
                onClick={() => {
                  onCloseAddModal();
                  setEditingIncome(null);
                  resetForm();
                }}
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
                  Amount ({currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 font-mono text-sm">
                    {currency}
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 5200.00"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Income Source Category
                </label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {DEFAULT_SOURCES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Transaction Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Description / Memo (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Monthly salary, freelancing client invoice #44..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onCloseAddModal();
                    setEditingIncome(null);
                    resetForm();
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/20 disabled:opacity-50 transition-all"
                >
                  {isSubmitting ? 'Saving...' : editingIncome ? 'Update Income' : 'Record Income'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
