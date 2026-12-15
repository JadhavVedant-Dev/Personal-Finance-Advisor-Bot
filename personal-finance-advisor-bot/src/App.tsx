import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { IncomeView } from './components/IncomeView';
import { ExpensesView } from './components/ExpensesView';
import { BudgetView } from './components/BudgetView';
import { SavingsView } from './components/SavingsView';
import { AIAdvisorView } from './components/AIAdvisorView';
import { ReportsView } from './components/ReportsView';
import { FlaskProjectView } from './components/FlaskProjectView';
import { ProfileModal } from './components/ProfileModal';
import { AuthModal } from './components/AuthModal';
import { ViewType, FinancialData, Income, Expense, Budget, SavingsGoal, User } from './types';
import {
  fetchFinancialData,
  addIncome,
  updateIncome,
  deleteIncome,
  addExpense,
  updateExpense,
  deleteExpense,
  addCustomCategory,
  saveBudget,
  updateBudget,
  deleteBudget,
  addSavingsGoal,
  contributeSavingsGoal,
  deleteSavingsGoal,
  resetDemoData,
  updateProfile,
} from './services/api';

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('finance_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return {
      id: 'user_demo_1',
      name: 'Alex Vance',
      email: 'alex@finance.io',
      currency: '$',
      monthlySavingsTarget: 1200,
      monthlyBudgetLimit: 4000,
    };
  });

  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Modals
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isOpenAddIncome, setIsOpenAddIncome] = useState(false);
  const [isOpenAddExpense, setIsOpenAddExpense] = useState(false);

  // Data
  const [data, setData] = useState<FinancialData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadData = async (activeUserId?: string) => {
    try {
      setIsLoading(true);
      const uid = activeUserId || user?.id || 'user_demo_1';
      const result = await fetchFinancialData(uid);
      setData(result);
      if (result.user) {
        setUser(result.user);
        localStorage.setItem('finance_user', JSON.stringify(result.user));
      }
    } catch (err: any) {
      console.error('Failed to load financial records:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute available months from all transaction dates
  const availableMonths = useMemo(() => {
    if (!data) return [new Date().toISOString().substring(0, 7)];
    const set = new Set<string>();
    data.incomes.forEach((i) => set.add(i.date.substring(0, 7)));
    data.expenses.forEach((e) => set.add(e.date.substring(0, 7)));
    data.budgets.forEach((b) => set.add(b.month));
    const sorted = Array.from(set).sort().reverse();
    return sorted.length > 0 ? sorted : [new Date().toISOString().substring(0, 7)];
  }, [data]);

  // Handlers
  const handleAuthSuccess = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    localStorage.setItem('finance_user', JSON.stringify(authenticatedUser));
    setIsAuthOpen(false);
    loadData(authenticatedUser.id);
    showToast(`Welcome back, ${authenticatedUser.name}!`);
  };

  const handleLogout = () => {
    localStorage.removeItem('finance_user');
    setUser(null);
    setIsAuthOpen(true);
  };

  const handleSaveProfile = async (profileData: Partial<User> & { newPassword?: string }) => {
    if (!user) return;
    const res = await updateProfile(user.id, profileData);
    setUser(res.user);
    localStorage.setItem('finance_user', JSON.stringify(res.user));
    await loadData(res.user.id);
    showToast('Profile updated successfully');
  };

  const handleResetDemo = async () => {
    try {
      setIsResetting(true);
      await resetDemoData();
      await loadData();
      showToast('Demo data restored to clean default state');
    } catch (err: any) {
      alert('Failed to reset demo data');
    } finally {
      setIsResetting(false);
    }
  };

  // Income Handlers
  const handleAddIncome = async (newIncome: Omit<Income, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return;
    await addIncome(user.id, newIncome);
    await loadData(user.id);
    showToast('Income entry logged successfully');
  };

  const handleUpdateIncome = async (id: string, updated: Partial<Income>) => {
    if (!user) return;
    await updateIncome(user.id, id, updated);
    await loadData(user.id);
    showToast('Income entry updated');
  };

  const handleDeleteIncome = async (id: string) => {
    if (!user) return;
    await deleteIncome(user.id, id);
    await loadData(user.id);
    showToast('Income record removed');
  };

  // Expense Handlers
  const handleAddExpense = async (newExpense: Omit<Expense, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return;
    await addExpense(user.id, newExpense);
    await loadData(user.id);
    showToast('Disbursement logged');
  };

  const handleUpdateExpense = async (id: string, updated: Partial<Expense>) => {
    if (!user) return;
    await updateExpense(user.id, id, updated);
    await loadData(user.id);
    showToast('Expense updated');
  };

  const handleDeleteExpense = async (id: string) => {
    if (!user) return;
    await deleteExpense(user.id, id);
    await loadData(user.id);
    showToast('Expense record removed');
  };

  const handleAddCategory = async (name: string, color: string) => {
    if (!user) return;
    await addCustomCategory(user.id, name, color);
    await loadData(user.id);
    showToast(`Added custom category "${name}"`);
  };

  // Budget Handlers
  const handleSaveBudget = async (budgetData: { category: string; allocatedAmount: number; month?: string }) => {
    if (!user) return;
    await saveBudget(user.id, budgetData);
    await loadData(user.id);
    showToast(`Category budget limit assigned for ${budgetData.category}`);
  };

  const handleUpdateBudget = async (id: string, budgetData: { allocatedAmount: number; category?: string }) => {
    if (!user) return;
    await updateBudget(user.id, id, budgetData);
    await loadData(user.id);
    showToast('Budget ceiling updated');
  };

  const handleDeleteBudget = async (id: string) => {
    if (!user) return;
    await deleteBudget(user.id, id);
    await loadData(user.id);
    showToast('Budget ceiling removed');
  };

  // Savings Handlers
  const handleAddGoal = async (goal: Omit<SavingsGoal, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return;
    await addSavingsGoal(user.id, goal);
    await loadData(user.id);
    showToast(`Milestone vault "${goal.name}" created`);
  };

  const handleContribute = async (goalId: string, amount: number, note?: string, date?: string) => {
    if (!user) return;
    await contributeSavingsGoal(user.id, goalId, amount, note, date);
    await loadData(user.id);
    showToast(`Deposited ${user.currency}${amount} into goal vault`);
  };

  const handleDeleteGoal = async (id: string) => {
    if (!user) return;
    await deleteSavingsGoal(user.id, id);
    await loadData(user.id);
    showToast('Savings goal deleted');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900 border border-emerald-500/40 text-emerald-300 text-xs font-semibold shadow-2xl animate-in slide-in-from-bottom-5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {/* Collapsible Sidebar */}
        <Sidebar
          currentView={currentView}
          onSelectView={setCurrentView}
          collapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          user={user}
          onOpenProfile={() => setIsProfileOpen(true)}
          onLogout={handleLogout}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Header Bar */}
          <Header
            currentView={currentView}
            user={user}
            selectedMonth={selectedMonth}
            availableMonths={availableMonths}
            onSelectMonth={setSelectedMonth}
            onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
            onOpenAddIncome={() => setIsOpenAddIncome(true)}
            onOpenAddExpense={() => setIsOpenAddExpense(true)}
            onResetDemo={handleResetDemo}
            isResetting={isResetting}
          />

          {/* View Container */}
          <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
            {isLoading && !data ? (
              <div className="flex flex-col items-center justify-center py-24 space-y-3">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-slate-400">Loading financial records...</span>
              </div>
            ) : data ? (
              <>
                {currentView === 'dashboard' && (
                  <DashboardView
                    data={data}
                    selectedMonth={selectedMonth}
                    onNavigate={setCurrentView}
                    onDeleteIncome={handleDeleteIncome}
                    onDeleteExpense={handleDeleteExpense}
                    onOpenAddIncome={() => setIsOpenAddIncome(true)}
                    onOpenAddExpense={() => setIsOpenAddExpense(true)}
                  />
                )}

                {currentView === 'income' && (
                  <IncomeView
                    data={data}
                    selectedMonth={selectedMonth}
                    onAddIncome={handleAddIncome}
                    onUpdateIncome={handleUpdateIncome}
                    onDeleteIncome={handleDeleteIncome}
                    isOpenAddModal={isOpenAddIncome}
                    onCloseAddModal={() => setIsOpenAddIncome(false)}
                    onOpenAddModal={() => setIsOpenAddIncome(true)}
                  />
                )}

                {currentView === 'expenses' && (
                  <ExpensesView
                    data={data}
                    selectedMonth={selectedMonth}
                    onAddExpense={handleAddExpense}
                    onUpdateExpense={handleUpdateExpense}
                    onDeleteExpense={handleDeleteExpense}
                    onAddCategory={handleAddCategory}
                    isOpenAddModal={isOpenAddExpense}
                    onCloseAddModal={() => setIsOpenAddExpense(false)}
                    onOpenAddModal={() => setIsOpenAddExpense(true)}
                  />
                )}

                {currentView === 'budget' && (
                  <BudgetView
                    data={data}
                    selectedMonth={selectedMonth}
                    onSaveBudget={handleSaveBudget}
                    onUpdateBudget={handleUpdateBudget}
                    onDeleteBudget={handleDeleteBudget}
                    onNavigate={setCurrentView}
                  />
                )}

                {currentView === 'advisor' && (
                  <AIAdvisorView
                    data={data}
                    onRefreshData={() => loadData(user?.id)}
                  />
                )}

                {currentView === 'savings' && (
                  <SavingsView
                    data={data}
                    onAddGoal={handleAddGoal}
                    onContribute={handleContribute}
                    onDeleteGoal={handleDeleteGoal}
                  />
                )}

                {currentView === 'reports' && (
                  <ReportsView
                    data={data}
                    availableMonths={availableMonths}
                  />
                )}

                {currentView === 'flask_code' && (
                  <FlaskProjectView />
                )}
              </>
            ) : (
              <div className="text-center py-20 text-slate-400">
                Failed to load financial records. Please refresh the page.
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Modals */}
      {user && (
        <ProfileModal
          user={user}
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          onSave={handleSaveProfile}
        />
      )}

      <AuthModal
        isOpen={isAuthOpen}
        onSuccess={handleAuthSuccess}
        onClose={() => setIsAuthOpen(false)}
      />
    </div>
  );
}
