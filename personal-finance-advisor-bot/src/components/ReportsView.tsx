import React, { useState, useMemo } from 'react';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Sparkles,
  TrendingUp,
  CreditCard,
  Wallet,
  PieChart,
  Percent,
  CheckCircle,
} from 'lucide-react';
import { FinancialData } from '../types';

interface ReportsViewProps {
  data: FinancialData;
  availableMonths: string[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ data, availableMonths }) => {
  const currency = data.user?.currency || '$';
  const defaultMonth = availableMonths[0] || new Date().toISOString().substring(0, 7);
  const [reportMonth, setReportMonth] = useState(defaultMonth);

  // Filter items for reportMonth
  const monthlyIncomes = useMemo(() => {
    return data.incomes.filter((i) => i.date.startsWith(reportMonth));
  }, [data.incomes, reportMonth]);

  const monthlyExpenses = useMemo(() => {
    return data.expenses.filter((e) => e.date.startsWith(reportMonth));
  }, [data.expenses, reportMonth]);

  const monthlyBudgets = useMemo(() => {
    return data.budgets.filter((b) => b.month === reportMonth);
  }, [data.budgets, reportMonth]);

  // Totals
  const totalIncome = useMemo(
    () => monthlyIncomes.reduce((acc, i) => acc + i.amount, 0),
    [monthlyIncomes]
  );

  const totalExpense = useMemo(
    () => monthlyExpenses.reduce((acc, e) => acc + e.amount, 0),
    [monthlyExpenses]
  );

  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((netSavings / totalIncome) * 100).toFixed(1) : '0';

  const totalAllocatedBudget = useMemo(
    () => monthlyBudgets.reduce((acc, b) => acc + b.allocatedAmount, 0),
    [monthlyBudgets]
  );

  const budgetUtilizationRate =
    totalAllocatedBudget > 0 ? Math.round((totalExpense / totalAllocatedBudget) * 100) : 0;

  // Category Breakdown
  const categorySummary = useMemo(() => {
    const map: Record<string, number> = {};
    monthlyExpenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });

    return Object.entries(map)
      .map(([cat, amount]) => ({
        category: cat,
        amount,
        percentage: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [monthlyExpenses, totalExpense]);

  // Export CSV Handler
  const handleDownloadCSV = () => {
    const rows = [
      ['Date', 'Type', 'Category/Source', 'Description', 'Payment Method', 'Amount'],
    ];

    monthlyIncomes.forEach((i) => {
      rows.push([i.date, 'Income', i.source, `"${(i.description || '').replace(/"/g, '""')}"`, 'Direct Inflow', i.amount.toString()]);
    });

    monthlyExpenses.forEach((e) => {
      rows.push([e.date, 'Expense', e.category, `"${(e.description || '').replace(/"/g, '""')}"`, e.paymentMethod || 'Other', (-e.amount).toString()]);
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((r) => r.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `financial_report_${reportMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Report Handler
  const handlePrintReport = () => {
    window.print();
  };

  const formattedMonthTitle = (() => {
    const [year, month] = reportMonth.split('-');
    const d = new Date(parseInt(year), parseInt(month) - 1, 1);
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  })();

  return (
    <div className="space-y-6">
      {/* Month Selection & Export Actions Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-100">Select Reporting Period</h3>
            <p className="text-xs text-slate-400">Generate reconciled statement for any past or active month</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={reportMonth}
            onChange={(e) => setReportMonth(e.target.value)}
            className="px-4 py-2 text-xs font-semibold bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <button
            onClick={handleDownloadCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handlePrintReport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Statement Canvas */}
      <div className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-xl space-y-8 print:bg-white print:text-black print:border-none print:shadow-none">
        {/* Statement Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800/80 print:border-slate-300 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 print:text-emerald-700">
              Personal Finance Advisory System
            </span>
            <h2 className="text-xl md:text-2xl font-bold text-slate-100 print:text-black mt-1">
              Monthly Financial Statement: {formattedMonthTitle}
            </h2>
            <p className="text-xs text-slate-400 print:text-slate-600 mt-1">
              Account Holder: {data.user.name} ({data.user.email}) · Generated on{' '}
              {new Date().toLocaleDateString()}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/60 print:bg-slate-100 border border-slate-700/60 print:border-slate-300 text-right">
            <span className="text-[11px] text-slate-400 print:text-slate-600 uppercase">
              Net Monthly Balance
            </span>
            <div
              className={`text-xl font-bold font-mono ${
                netSavings >= 0 ? 'text-emerald-400 print:text-emerald-700' : 'text-rose-400 print:text-rose-700'
              }`}
            >
              {netSavings >= 0 ? '+' : ''}
              {currency}{netSavings.toLocaleString()}
            </div>
          </div>
        </div>

        {/* 4 Financial Reconciled Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-800/40 print:bg-slate-50 border border-slate-800 print:border-slate-200">
            <span className="text-xs text-slate-400 print:text-slate-600">Total Inflow</span>
            <div className="text-lg font-bold font-mono text-emerald-400 print:text-emerald-700 mt-1">
              {currency}{totalIncome.toLocaleString()}
            </div>
            <span className="text-[11px] text-slate-500">{monthlyIncomes.length} earnings entries</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/40 print:bg-slate-50 border border-slate-800 print:border-slate-200">
            <span className="text-xs text-slate-400 print:text-slate-600">Total Outflow</span>
            <div className="text-lg font-bold font-mono text-rose-400 print:text-rose-700 mt-1">
              {currency}{totalExpense.toLocaleString()}
            </div>
            <span className="text-[11px] text-slate-500">{monthlyExpenses.length} disbursements</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/40 print:bg-slate-50 border border-slate-800 print:border-slate-200">
            <span className="text-xs text-slate-400 print:text-slate-600">Savings Retention Rate</span>
            <div className="text-lg font-bold font-mono text-cyan-400 print:text-cyan-700 mt-1">
              {savingsRate}%
            </div>
            <span className="text-[11px] text-slate-500">Net capital ratio</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/40 print:bg-slate-50 border border-slate-800 print:border-slate-200">
            <span className="text-xs text-slate-400 print:text-slate-600">Budget Utilization</span>
            <div className="text-lg font-bold font-mono text-violet-400 print:text-violet-700 mt-1">
              {budgetUtilizationRate}%
            </div>
            <span className="text-[11px] text-slate-500">
              Of {currency}{totalAllocatedBudget.toLocaleString()} ceiling
            </span>
          </div>
        </div>

        {/* AI-Generated Monthly Insights Callout */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-violet-950/40 via-slate-900 to-indigo-950/40 print:bg-slate-100 border border-violet-500/30 print:border-slate-300 space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-400 print:text-violet-700">
              Gemini AI Monthly Synthesis
            </h4>
          </div>
          <p className="text-xs text-slate-300 print:text-slate-700 leading-relaxed">
            During {formattedMonthTitle}, you achieved a net savings surplus of {currency}
            {netSavings.toLocaleString()} resulting in an effective savings rate of {savingsRate}%.{' '}
            {categorySummary[0]
              ? `Your highest expenditure category was ${categorySummary[0].category}, accounting for ${categorySummary[0].percentage}% of your outflows.`
              : ''}{' '}
            {budgetUtilizationRate <= 100
              ? 'Your capital discipline successfully remained inside the projected budget parameters.'
              : 'Caution: Outflows exceeded overall allocated budgets by ' +
                (budgetUtilizationRate - 100) +
                '%. Recommend auditing top spend categories for the upcoming month.'}
          </p>
        </div>

        {/* Category Breakdown Table */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-slate-700">
            Disbursement Categorization Breakdown
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 print:border-slate-300 text-[11px] font-semibold text-slate-400 print:text-slate-600 uppercase">
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Total Amount</th>
                  <th className="py-2.5 px-3">Share of Outflows</th>
                  <th className="py-2.5 px-3">Proportional Bar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 print:divide-slate-200">
                {categorySummary.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-slate-500">
                      No expense records registered for {reportMonth}.
                    </td>
                  </tr>
                ) : (
                  categorySummary.map((c) => (
                    <tr key={c.category} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-3 font-semibold text-slate-200 print:text-black">
                        {c.category}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-100 print:text-black">
                        {currency}{c.amount.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-400 print:text-slate-600">
                        {c.percentage}%
                      </td>
                      <td className="py-2.5 px-3 w-48">
                        <div className="w-full h-2 rounded-full bg-slate-800 print:bg-slate-200 overflow-hidden">
                          <div
                            style={{ width: `${c.percentage}%` }}
                            className="h-full rounded-full bg-indigo-500 print:bg-indigo-700"
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detailed Transactions Section */}
        <div className="space-y-3 pt-4 border-t border-slate-800 print:border-slate-300">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-slate-700">
            Reconciled Ledger Entries
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 print:border-slate-300 text-[11px] font-semibold text-slate-400 print:text-slate-600 uppercase">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Category/Source</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 print:divide-slate-200">
                {[...monthlyIncomes.map((i) => ({ ...i, txType: 'Income' as const })),
                  ...monthlyExpenses.map((e) => ({ ...e, txType: 'Expense' as const }))]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/30">
                      <td className="py-2 px-3 font-mono text-slate-400 print:text-slate-600 text-[11px]">
                        {item.date}
                      </td>
                      <td className="py-2 px-3">
                        <span
                          className={`font-semibold ${
                            item.txType === 'Income'
                              ? 'text-emerald-400 print:text-emerald-700'
                              : 'text-rose-400 print:text-rose-700'
                          }`}
                        >
                          {item.txType}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-300 print:text-black">
                        {(item as any).category || (item as any).source}
                      </td>
                      <td className="py-2 px-3 text-slate-400 print:text-slate-600 truncate max-w-xs">
                        {item.description || '-'}
                      </td>
                      <td
                        className={`py-2 px-3 text-right font-mono font-bold ${
                          item.txType === 'Income'
                            ? 'text-emerald-400 print:text-emerald-700'
                            : 'text-rose-400 print:text-rose-700'
                        }`}
                      >
                        {item.txType === 'Income' ? '+' : '-'}
                        {currency}{item.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Statement Footer */}
        <div className="pt-6 border-t border-slate-800 print:border-slate-300 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Personal Finance Advisor Bot · Certified Automated Reconciliation</span>
          <span>Educational and planning purpose statement</span>
        </div>
      </div>
    </div>
  );
};
