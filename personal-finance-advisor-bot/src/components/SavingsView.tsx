import React, { useState } from 'react';
import {
  Target,
  Plus,
  PiggyBank,
  CheckCircle2,
  Calendar,
  Trash2,
  ArrowUpRight,
  Sparkles,
  Award,
  DollarSign,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SavingsGoal, SavingsContribution, FinancialData } from '../types';

interface SavingsViewProps {
  data: FinancialData;
  onAddGoal: (goal: Omit<SavingsGoal, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  onContribute: (goalId: string, amount: number, note?: string, date?: string) => Promise<void>;
  onDeleteGoal: (id: string) => Promise<void>;
}

export const SavingsView: React.FC<SavingsViewProps> = ({
  data,
  onAddGoal,
  onContribute,
  onDeleteGoal,
}) => {
  const currency = data.user?.currency || '$';

  // Modals
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [contributingGoal, setContributingGoal] = useState<SavingsGoal | null>(null);

  // New Goal Form
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [initialAmount, setInitialAmount] = useState('');
  const [targetDate, setTargetDate] = useState('2027-01-01');
  const [category, setCategory] = useState('Personal Savings');

  // Contribution Form
  const [contribAmount, setContribAmount] = useState('');
  const [contribNote, setContribNote] = useState('');
  const [contribDate, setContribDate] = useState(new Date().toISOString().substring(0, 10));

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Total savings metrics
  const totalSaved = data.savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0);
  const totalTarget = data.savingsGoals.reduce((acc, g) => acc + g.targetAmount, 0);
  const overallCompletion = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;
  const completedGoalsCount = data.savingsGoals.filter((g) => g.currentAmount >= g.targetAmount).length;

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10B981', '#6366F1', '#EC4899', '#F59E0B'],
      });
    } catch (e) {
      // fallback safe
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const tVal = parseFloat(targetAmount);
    const iVal = parseFloat(initialAmount) || 0;

    if (!goalName.trim() || isNaN(tVal) || tVal <= 0) {
      setErrorMsg('Please specify a valid goal name and positive target amount.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await onAddGoal({
        name: goalName.trim(),
        targetAmount: tVal,
        currentAmount: iVal,
        targetDate,
        category,
      });

      if (iVal >= tVal) {
        triggerCelebration();
      }

      setIsAddGoalOpen(false);
      setGoalName('');
      setTargetAmount('');
      setInitialAmount('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create goal');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contributingGoal) return;
    const cVal = parseFloat(contribAmount);

    if (isNaN(cVal) || cVal <= 0) {
      setErrorMsg('Please enter a positive contribution amount.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await onContribute(contributingGoal.id, cVal, contribNote, contribDate);

      if (contributingGoal.currentAmount + cVal >= contributingGoal.targetAmount) {
        triggerCelebration();
      }

      setContributingGoal(null);
      setContribAmount('');
      setContribNote('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Contribution failed');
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
            <span>Cumulative Capital Saved</span>
            <PiggyBank className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-cyan-400">
            {currency}{totalSaved.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">Across all milestone vaults</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Aggregate Target Portfolio</span>
            <Target className="w-4 h-4 text-violet-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-100">
            {currency}{totalTarget.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {currency}{Math.max(0, totalTarget - totalSaved).toLocaleString()} remaining to fund
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Overall Goal Progress</span>
            <span className="font-mono text-xs font-bold text-slate-200">{overallCompletion}%</span>
          </div>
          <div className="mt-2">
            <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${Math.min(100, overallCompletion)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-500"
              />
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-400">Portfolio fulfillment index</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Achieved Milestones</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-amber-400">
            {completedGoalsCount} / {data.savingsGoals.length}
          </div>
          <div className="mt-1 text-xs text-slate-400">100% funded goals</div>
        </div>
      </div>

      {/* Main Goals Section */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/70">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Active Savings Goals</h3>
            <p className="text-xs text-slate-400">Track and deposit capital toward targeted financial objectives</p>
          </div>
          <button
            onClick={() => {
              setErrorMsg('');
              setIsAddGoalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 shadow-md shadow-cyan-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Goal</span>
          </button>
        </div>

        {/* Goals Grid */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.savingsGoals.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-400 text-xs">
              No savings goals established yet. Create an Emergency Fund or milestone target above!
            </div>
          ) : (
            data.savingsGoals.map((goal) => {
              const pct = goal.targetAmount > 0 ? Math.round((goal.currentAmount / goal.targetAmount) * 100) : 0;
              const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
              const isCompleted = goal.currentAmount >= goal.targetAmount;

              return (
                <div
                  key={goal.id}
                  className={`p-5 rounded-2xl bg-slate-800/40 border transition-all flex flex-col justify-between ${
                    isCompleted
                      ? 'border-emerald-500/40 shadow-lg shadow-emerald-500/5'
                      : 'border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                          {goal.category}
                        </span>
                        <h4 className="text-base font-bold text-slate-100 mt-0.5">{goal.name}</h4>
                      </div>
                      <div className="flex items-center gap-1">
                        {isCompleted && (
                          <span className="p-1 rounded-full bg-emerald-500/20 text-emerald-400" title="Goal Completed!">
                            <CheckCircle2 className="w-4 h-4" />
                          </span>
                        )}
                        <button
                          onClick={() => onDeleteGoal(goal.id)}
                          className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors"
                          title="Delete goal"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Numbers */}
                    <div className="mt-4 space-y-1.5 font-mono text-xs">
                      <div className="flex items-baseline justify-between">
                        <span className="text-slate-400">Saved:</span>
                        <span className="font-bold text-cyan-400 text-sm">
                          {currency}{goal.currentAmount.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-slate-400">Target:</span>
                        <span className="text-slate-200">{currency}{goal.targetAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-slate-400">{isCompleted ? 'Status:' : 'Remaining:'}</span>
                        <span className={isCompleted ? 'text-emerald-400 font-semibold' : 'text-slate-300'}>
                          {isCompleted ? 'Goal Achieved!' : `${currency}${remaining.toLocaleString()}`}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden mt-3">
                      <div
                        style={{ width: `${Math.min(100, pct)}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          isCompleted
                            ? 'bg-emerald-500'
                            : 'bg-gradient-to-r from-cyan-500 to-indigo-500'
                        }`}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                      <span>{pct}% complete</span>
                      <span className="flex items-center gap-1 text-[10px]">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        Target: {goal.targetDate}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 pt-3 border-t border-slate-700/50">
                    <button
                      onClick={() => {
                        setContributingGoal(goal);
                        setContribAmount('');
                        setContribNote('');
                        setErrorMsg('');
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold text-white bg-slate-700/60 hover:bg-slate-700 border border-slate-600/60 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Deposit Contribution</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Recent Savings Contributions Log */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-100 pb-3 border-b border-slate-800/70">
          Savings Contribution History
        </h3>
        <div className="mt-3 overflow-x-auto">
          {data.savingsContributions.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400">
              No deposit contributions logged yet.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800/60 text-[11px] font-semibold text-slate-400 uppercase">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Goal</th>
                  <th className="py-2.5 px-3">Memo / Note</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {data.savingsContributions.slice(0, 10).map((c) => {
                  const parentGoal = data.savingsGoals.find((g) => g.id === c.goalId);
                  return (
                    <tr key={c.id} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-3 font-mono text-slate-400 text-[11px]">{c.date}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-200">
                        {parentGoal ? parentGoal.name : 'Archived Goal'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-400 truncate max-w-xs">{c.note || '-'}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-cyan-400">
                        +{currency}{c.amount.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal: Create Goal */}
      {isAddGoalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Create Savings Goal</h3>
                  <p className="text-xs text-slate-400">Define milestone amount and timeframe</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddGoalOpen(false)}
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

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Goal Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Emergency Reserve, M4 MacBook, Trip to Iceland"
                  required
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Target Amount ({currency})
                  </label>
                  <input
                    type="number"
                    step="10"
                    placeholder="e.g. 5000"
                    required
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Starting Balance
                  </label>
                  <input
                    type="number"
                    step="10"
                    placeholder="e.g. 500 (optional)"
                    value={initialAmount}
                    onChange={(e) => setInitialAmount(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Category Tag
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  >
                    <option value="Safety Net">Emergency / Safety Net</option>
                    <option value="Gadgets">Tech & Hardware</option>
                    <option value="Travel">Travel & Vacation</option>
                    <option value="Education">Education & Courses</option>
                    <option value="Vehicle">Vehicle / Transport</option>
                    <option value="Personal Savings">Personal Savings</option>
                    <option value="Investment">Investment Capital</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Target Date
                  </label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddGoalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 shadow-md shadow-cyan-600/20 disabled:opacity-50 transition-all"
                >
                  {isSubmitting ? 'Creating...' : 'Establish Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Contribution */}
      {contributingGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    Deposit to {contributingGoal.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Current: {currency}{contributingGoal.currentAmount.toLocaleString()} / {currency}{contributingGoal.targetAmount.toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setContributingGoal(null)}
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

            <form onSubmit={handleAddContribution} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Deposit Amount ({currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 font-mono text-sm">
                    {currency}
                  </span>
                  <input
                    type="number"
                    step="1"
                    placeholder="e.g. 250"
                    required
                    value={contribAmount}
                    onChange={(e) => setContribAmount(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Deposit Date
                </label>
                <input
                  type="date"
                  required
                  value={contribDate}
                  onChange={(e) => setContribDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Note / Memo
                </label>
                <input
                  type="text"
                  placeholder="e.g. Monthly allocation, bonus split..."
                  value={contribNote}
                  onChange={(e) => setContribNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setContributingGoal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 shadow-md shadow-cyan-600/20 disabled:opacity-50 transition-all"
                >
                  {isSubmitting ? 'Recording...' : 'Confirm Deposit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
