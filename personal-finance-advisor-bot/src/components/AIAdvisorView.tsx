import React, { useState } from 'react';
import {
  Bot,
  Sparkles,
  Send,
  PieChart,
  TrendingDown,
  PiggyBank,
  HeartPulse,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Zap,
  HelpCircle,
} from 'lucide-react';
import {
  FinancialData,
  AIBudgetResponse,
  AISpendingResponse,
  AISavingsResponse,
  AIHealthResponse,
} from '../types';
import {
  askAIAdvisor,
  generateAIBudget,
  analyzeAISpending,
  getAISavingsRecommendations,
  evaluateAIHealth,
  batchApplyBudget,
} from '../services/api';

interface AIAdvisorViewProps {
  data: FinancialData;
  onRefreshData: () => Promise<void>;
}

type AdvisorTab = 'chat' | 'budget' | 'spending' | 'savings' | 'health';

export const AIAdvisorView: React.FC<AIAdvisorViewProps> = ({ data, onRefreshData }) => {
  const currency = data.user?.currency || '$';
  const [activeTab, setActiveTab] = useState<AdvisorTab>('chat');

  // 1. Chatbot State
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; time: string }>>([
    {
      sender: 'bot',
      text: `Hello ${data.user?.name || 'there'}! I am your Personal Finance Advisor Bot powered by Google Gemini. I have live visibility into your income streams, expense categories, budget thresholds, and savings goals.\n\nAsk me anything about optimizing your cash flows, cutting discretionary costs, or reaching your milestone targets!`,
      time: 'Just now',
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);

  // 2. Budget Generator State
  const [budgetStrategy, setBudgetStrategy] = useState('balanced_50_30_20');
  const [budgetResult, setBudgetResult] = useState<AIBudgetResponse | null>(null);
  const [isLoadingBudget, setIsLoadingBudget] = useState(false);
  const [isApplyingBudget, setIsApplyingBudget] = useState(false);
  const [applySuccessMsg, setApplySuccessMsg] = useState('');

  // 3. Spending Analysis State
  const [spendingResult, setSpendingResult] = useState<AISpendingResponse | null>(null);
  const [isLoadingSpending, setIsLoadingSpending] = useState(false);

  // 4. Savings Recommendations State
  const [savingsResult, setSavingsResult] = useState<AISavingsResponse | null>(null);
  const [isLoadingSavings, setIsLoadingSavings] = useState(false);

  // 5. Health Evaluation State
  const [healthResult, setHealthResult] = useState<AIHealthResponse | null>(null);
  const [isLoadingHealth, setIsLoadingHealth] = useState(false);

  // Quick Prompt Chips
  const PROMPT_CHIPS = [
    'Where am I spending the most?',
    'How can I save more money this month?',
    'How much should I save monthly?',
    'How can I reduce unnecessary expenses?',
    'Analyze my spending this month.',
    'Suggest a budget based on my income.',
  ];

  // Handlers
  const handleSendChat = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isSendingChat) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: 'user' as const, text: text.trim(), time: timeStr };

    setChatMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsSendingChat(true);

    try {
      const response = await askAIAdvisor(data.user.id, text.trim());
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: response.reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: `I encountered an issue analyzing your query: ${err.message}. Please verify server connectivity or your Gemini API key in Settings > Secrets.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleGenerateBudget = async () => {
    try {
      setIsLoadingBudget(true);
      setApplySuccessMsg('');
      const res = await generateAIBudget(data.user.id, budgetStrategy);
      setBudgetResult(res);
    } catch (err: any) {
      alert(err.message || 'Failed to generate budget');
    } finally {
      setIsLoadingBudget(false);
    }
  };

  const handleApplyBudgetToDatabase = async () => {
    if (!budgetResult) return;
    try {
      setIsApplyingBudget(true);
      const allocations = budgetResult.allocations.map((a) => ({
        category: a.category,
        amount: a.amount,
      }));
      await batchApplyBudget(data.user.id, allocations);
      await onRefreshData();
      setApplySuccessMsg('Successfully applied Gemini budget allocations to your database!');
    } catch (err: any) {
      alert(err.message || 'Failed to apply allocations');
    } finally {
      setIsApplyingBudget(false);
    }
  };

  const handleAnalyzeSpending = async () => {
    try {
      setIsLoadingSpending(true);
      const res = await analyzeAISpending(data.user.id);
      setSpendingResult(res);
    } catch (err: any) {
      alert(err.message || 'Failed to analyze spending');
    } finally {
      setIsLoadingSpending(false);
    }
  };

  const handleFetchSavingsRecs = async () => {
    try {
      setIsLoadingSavings(true);
      const res = await getAISavingsRecommendations(data.user.id);
      setSavingsResult(res);
    } catch (err: any) {
      alert(err.message || 'Failed to load savings recommendations');
    } finally {
      setIsLoadingSavings(false);
    }
  };

  const handleEvaluateHealth = async () => {
    try {
      setIsLoadingHealth(true);
      const res = await evaluateAIHealth(data.user.id);
      setHealthResult(res);
    } catch (err: any) {
      alert(err.message || 'Failed to evaluate financial health');
    } finally {
      setIsLoadingHealth(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation Tabs for AI Modules */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-900/90 border border-slate-800/80 rounded-2xl shadow-lg">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'chat'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Bot className="w-4 h-4 text-emerald-400" />
          <span>Conversational Chatbot</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('budget');
            if (!budgetResult && !isLoadingBudget) handleGenerateBudget();
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'budget'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <PieChart className="w-4 h-4 text-violet-400" />
          <span>AI Budget Architect</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('spending');
            if (!spendingResult && !isLoadingSpending) handleAnalyzeSpending();
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'spending'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <TrendingDown className="w-4 h-4 text-rose-400" />
          <span>Spending Forensics</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('savings');
            if (!savingsResult && !isLoadingSavings) handleFetchSavingsRecs();
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'savings'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <PiggyBank className="w-4 h-4 text-cyan-400" />
          <span>Savings & Safety Net</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('health');
            if (!healthResult && !isLoadingHealth) handleEvaluateHealth();
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'health'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <HeartPulse className="w-4 h-4 text-emerald-400" />
          <span>Financial Health Diagnostic</span>
        </button>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 1. CHATBOT TAB                                                */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'chat' && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg flex flex-col h-[640px]">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/70 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-violet-600/20 text-violet-400 border border-violet-500/30">
                <Bot className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">
                  Financial Advisor Bot (Google Gemini 3.8 Flash)
                </h3>
                <p className="text-xs text-slate-400">
                  Trained to analyze your real balances, income entries, and budgets
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              Active Context
            </span>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 my-2">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 max-w-[85%] ${
                  msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
                      : 'bg-gradient-to-br from-emerald-500 to-indigo-600 text-slate-950 font-bold'
                  }`}
                >
                  {msg.sender === 'user' ? 'You' : <Sparkles className="w-4 h-4 text-white" />}
                </div>

                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed space-y-1 ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-slate-800/90 text-slate-200 border border-slate-700/60 rounded-tl-none whitespace-pre-line'
                  }`}
                >
                  <div>{msg.text}</div>
                  <div
                    className={`text-[10px] text-right ${
                      msg.sender === 'user' ? 'text-indigo-200' : 'text-slate-400'
                    }`}
                  >
                    {msg.time}
                  </div>
                </div>
              </div>
            ))}

            {isSendingChat && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700/60 text-xs text-slate-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Gemini is analyzing your cash flows and formulating guidance...
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex items-center gap-2 overflow-x-auto py-2 shrink-0 border-t border-slate-800/60">
            {PROMPT_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendChat(chip)}
                disabled={isSendingChat}
                className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-800 hover:text-white border border-slate-700/60 whitespace-nowrap transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="flex items-center gap-2 pt-2 shrink-0"
          >
            <input
              type="text"
              placeholder="Ask anything (e.g. Can I afford a $400 purchase? How to cut food costs?)..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={isSendingChat}
              className="flex-1 px-4 py-2.5 text-xs bg-slate-800 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
            <button
              type="submit"
              disabled={isSendingChat || !inputMessage.trim()}
              className="flex items-center justify-center p-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-50 transition-colors shadow-md shadow-violet-600/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. AI BUDGET GENERATOR TAB                                    */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'budget' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/70">
              <div>
                <h3 className="text-sm font-bold text-slate-100">
                  AI Personalized Budget Architect
                </h3>
                <p className="text-xs text-slate-400">
                  Synthesizes custom category budget ceilings matching your actual income velocity
                </p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={budgetStrategy}
                  onChange={(e) => setBudgetStrategy(e.target.value)}
                  className="px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-slate-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                >
                  <option value="balanced_50_30_20">Balanced 50/30/20 Rule</option>
                  <option value="aggressive_savings">Aggressive Wealth Accelerator (35% Savings)</option>
                  <option value="frugal_minimalist">Frugal Essential Baseline</option>
                </select>

                <button
                  onClick={handleGenerateBudget}
                  disabled={isLoadingBudget}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 shadow-md shadow-violet-600/20 disabled:opacity-50 transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingBudget ? 'animate-spin' : ''}`} />
                  <span>{isLoadingBudget ? 'Synthesizing...' : 'Generate Plan'}</span>
                </button>
              </div>
            </div>

            {applySuccessMsg && (
              <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{applySuccessMsg}</span>
              </div>
            )}

            {budgetResult && (
              <div className="mt-6 space-y-6 animate-in fade-in">
                {/* Blueprint Summary Banner */}
                <div className="p-4 rounded-xl bg-violet-950/40 border border-violet-500/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                      {budgetResult.strategyName}
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-400">
                      Projected Monthly Surplus: {currency}{budgetResult.projectedSavings.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{budgetResult.summary}</p>
                </div>

                {/* Structured Allocations Table */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                    Category Allocation Matrix
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase">
                          <th className="py-2.5 px-3">Category</th>
                          <th className="py-2.5 px-3">Monthly Cap</th>
                          <th className="py-2.5 px-3">% of Inflow</th>
                          <th className="py-2.5 px-3">Gemini Rationale</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40">
                        {budgetResult.allocations.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-800/30">
                            <td className="py-3 px-3 font-bold text-slate-200">{item.category}</td>
                            <td className="py-3 px-3 font-mono font-bold text-violet-400">
                              {currency}{item.amount.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 font-mono text-slate-300">{item.percentage}%</td>
                            <td className="py-3 px-3 text-slate-400">{item.rationale}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Key Tactical Tips */}
                {budgetResult.keyTips && budgetResult.keyTips.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                    <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      Tactical Recommendations from Gemini:
                    </h4>
                    <ul className="space-y-1 text-xs text-slate-400 list-disc list-inside">
                      {budgetResult.keyTips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Apply Button */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                  <button
                    onClick={handleApplyBudgetToDatabase}
                    disabled={isApplyingBudget}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/20 disabled:opacity-50 transition-all"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{isApplyingBudget ? 'Applying...' : 'Apply These Budgets to Database'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. SPENDING FORENSICS TAB                                     */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'spending' && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/70">
            <div>
              <h3 className="text-sm font-bold text-slate-100">AI Spending Forensics & Waste Audit</h3>
              <p className="text-xs text-slate-400">
                Identifies reducible discretionary leaks, subscription drag, and overextended categories
              </p>
            </div>
            <button
              onClick={handleAnalyzeSpending}
              disabled={isLoadingSpending}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-600/20 disabled:opacity-50 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSpending ? 'animate-spin' : ''}`} />
              <span>{isLoadingSpending ? 'Analyzing...' : 'Run Forensic Audit'}</span>
            </button>
          </div>

          {spendingResult && (
            <div className="space-y-6 animate-in fade-in">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-xs text-slate-400">Top Expenditure Center</span>
                  <div className="text-xl font-bold text-slate-100 mt-1">
                    {spendingResult.topSpendingCategory}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-xs text-slate-400">Estimated Reducible Outflows</span>
                  <div className="text-xl font-bold font-mono text-amber-400 mt-1">
                    {currency}{spendingResult.unnecessarySpendingEstimate.toLocaleString()} / mo
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-xs text-slate-400">Recoverable Annual Capital</span>
                  <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
                    {currency}{(spendingResult.potentialMonthlySavings * 12).toLocaleString()} / yr
                  </div>
                </div>
              </div>

              {/* Insights List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Forensic Behavioral Insights
                </h4>
                {spendingResult.spendingInsights.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200 text-xs">{item.category}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          item.impact === 'High'
                            ? 'bg-rose-500/20 text-rose-400'
                            : item.impact === 'Medium'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {item.impact} Savings Impact
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{item.observation}</p>
                    <div className="text-xs text-emerald-400 font-medium pt-1 flex items-center gap-1.5">
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.action}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 4. SAVINGS & EMERGENCY FUND TAB                               */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'savings' && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/70">
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                AI Savings Velocity & Emergency Fund Guidance
              </h3>
              <p className="text-xs text-slate-400">
                Calculates essential monthly survival threshold and safety net horizon
              </p>
            </div>
            <button
              onClick={handleFetchSavingsRecs}
              disabled={isLoadingSavings}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 shadow-md shadow-cyan-600/20 disabled:opacity-50 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSavings ? 'animate-spin' : ''}`} />
              <span>{isLoadingSavings ? 'Evaluating...' : 'Refresh Guidance'}</span>
            </button>
          </div>

          {savingsResult && (
            <div className="space-y-6 animate-in fade-in">
              {/* Emergency Reserve Box */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-950/50 via-slate-900 to-indigo-950/50 border border-cyan-500/30 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">
                      Emergency Reserve Diagnostics
                    </h4>
                    <p className="text-xs text-slate-400">
                      Baseline monthly survival cost calculated at {currency}
                      {savingsResult.emergencyFund.monthlyBaselineExpense.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[11px] text-slate-400">3-Month Shield</span>
                    <div className="text-lg font-bold font-mono text-slate-100 mt-1">
                      {currency}{savingsResult.emergencyFund.target3Months.toLocaleString()}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[11px] text-slate-400">6-Month Fortress</span>
                    <div className="text-lg font-bold font-mono text-cyan-400 mt-1">
                      {currency}{savingsResult.emergencyFund.target6Months.toLocaleString()}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[11px] text-slate-400">Months Protected</span>
                    <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
                      {savingsResult.emergencyFund.monthsProtected} Months
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {savingsResult.emergencyFund.recommendation}
                </p>
              </div>

              {/* Actionable Recommendations */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Targeted Wealth Accumulation Directives
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savingsResult.recommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-2 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-200 text-xs">{rec.title}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                            {rec.difficulty}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                          {rec.description}
                        </p>
                      </div>
                      <div className="pt-2 text-xs font-mono font-bold text-cyan-400">
                        Savings: {rec.potentialSavings}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5. FINANCIAL HEALTH EVALUATION                                */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'health' && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/70">
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                Comprehensive Financial Health Diagnostic
              </h3>
              <p className="text-xs text-slate-400">
                Holistic score combining savings rate, debt vulnerability, and budget discipline
              </p>
            </div>
            <button
              onClick={handleEvaluateHealth}
              disabled={isLoadingHealth}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/20 disabled:opacity-50 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingHealth ? 'animate-spin' : ''}`} />
              <span>{isLoadingHealth ? 'Diagnosing...' : 'Recalculate Health'}</span>
            </button>
          </div>

          {healthResult && (
            <div className="space-y-6 animate-in fade-in">
              {/* Score Hero */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-indigo-950/40 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Financial Health Index
                  </span>
                  <div className="flex items-baseline gap-3 mt-1">
                    <span className="text-4xl font-extrabold font-mono text-slate-100">
                      {healthResult.overallScore} / 100
                    </span>
                    <span className="text-2xl font-bold text-emerald-400">
                      Grade: {healthResult.grade}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2 max-w-xl leading-relaxed">
                    {healthResult.summary}
                  </p>
                </div>

                <div className="w-24 h-24 rounded-full bg-slate-950 border-4 border-emerald-500 flex flex-col items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
                  <HeartPulse className="w-7 h-7 text-emerald-400" />
                  <span className="text-[10px] font-bold text-slate-300 mt-0.5">HEALTHY</span>
                </div>
              </div>

              {/* 4 Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {healthResult.pillars.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200 text-xs">{p.name}</span>
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        {p.score}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        style={{ width: `${p.score}%` }}
                        className="h-full rounded-full bg-emerald-500"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 pt-1 leading-snug">{p.feedback}</p>
                  </div>
                ))}
              </div>

              {/* Strengths & Next 30-Day Roadmap */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    Key Identified Strengths
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-400 list-disc list-inside">
                    {healthResult.strengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-indigo-400" />
                    Next 30-Day Action Roadmap
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-400 list-decimal list-inside">
                    {healthResult.next30DayRoadmap.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
