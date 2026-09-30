import {
  FinancialData,
  Income,
  Expense,
  Budget,
  SavingsGoal,
  SavingsContribution,
  CustomCategory,
  User,
  AIBudgetResponse,
  AISpendingResponse,
  AISavingsResponse,
  AIHealthResponse,
} from '../types';

const BASE_URL = '';

function getHeaders(userId?: string): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (userId) {
    headers['x-user-id'] = userId;
  }
  return headers;
}

export async function fetchFinancialData(userId: string): Promise<FinancialData> {
  const res = await fetch(`${BASE_URL}/api/finance/data`, {
    headers: getHeaders(userId),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to fetch financial records');
  }
  return res.json();
}

export async function loginUser(email: string, password: string): Promise<{ user: User }> {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Login failed. Please check credentials.');
  }
  return res.json();
}

export async function registerUser(name: string, email: string, password: string): Promise<{ user: User }> {
  const res = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name, email, password }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Registration failed.');
  }
  return res.json();
}

export async function updateProfile(userId: string, data: Partial<User> & { newPassword?: string }): Promise<{ user: User }> {
  const res = await fetch(`${BASE_URL}/api/auth/profile`, {
    method: 'PUT',
    headers: getHeaders(userId),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to update profile.');
  }
  return res.json();
}

export async function resetDemoData(): Promise<void> {
  await fetch(`${BASE_URL}/api/finance/reset-demo`, {
    method: 'POST',
    headers: getHeaders(),
  });
}

// Income
export async function addIncome(userId: string, data: Omit<Income, 'id' | 'userId' | 'createdAt'>): Promise<Income> {
  const res = await fetch(`${BASE_URL}/api/finance/income`, {
    method: 'POST',
    headers: getHeaders(userId),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to record income');
  return res.json();
}

export async function updateIncome(userId: string, id: string, data: Partial<Income>): Promise<Income> {
  const res = await fetch(`${BASE_URL}/api/finance/income/${id}`, {
    method: 'PUT',
    headers: getHeaders(userId),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update income');
  return res.json();
}

export async function deleteIncome(userId: string, id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/finance/income/${id}`, {
    method: 'DELETE',
    headers: getHeaders(userId),
  });
  if (!res.ok) throw new Error('Failed to delete income');
}

// Expense
export async function addExpense(userId: string, data: Omit<Expense, 'id' | 'userId' | 'createdAt'>): Promise<Expense> {
  const res = await fetch(`${BASE_URL}/api/finance/expense`, {
    method: 'POST',
    headers: getHeaders(userId),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to record expense');
  return res.json();
}

export async function updateExpense(userId: string, id: string, data: Partial<Expense>): Promise<Expense> {
  const res = await fetch(`${BASE_URL}/api/finance/expense/${id}`, {
    method: 'PUT',
    headers: getHeaders(userId),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update expense');
  return res.json();
}

export async function deleteExpense(userId: string, id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/finance/expense/${id}`, {
    method: 'DELETE',
    headers: getHeaders(userId),
  });
  if (!res.ok) throw new Error('Failed to delete expense');
}

export async function addCustomCategory(userId: string, name: string, color: string): Promise<CustomCategory> {
  const res = await fetch(`${BASE_URL}/api/finance/categories`, {
    method: 'POST',
    headers: getHeaders(userId),
    body: JSON.stringify({ name, color }),
  });
  if (!res.ok) throw new Error('Failed to add category');
  return res.json();
}

// Budget
export async function saveBudget(userId: string, data: { category: string; allocatedAmount: number; month?: string }): Promise<Budget> {
  const res = await fetch(`${BASE_URL}/api/finance/budget`, {
    method: 'POST',
    headers: getHeaders(userId),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to save budget');
  return res.json();
}

export async function updateBudget(userId: string, id: string, data: { allocatedAmount: number; category?: string }): Promise<Budget> {
  const res = await fetch(`${BASE_URL}/api/finance/budget/${id}`, {
    method: 'PUT',
    headers: getHeaders(userId),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update budget');
  return res.json();
}

export async function deleteBudget(userId: string, id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/finance/budget/${id}`, {
    method: 'DELETE',
    headers: getHeaders(userId),
  });
  if (!res.ok) throw new Error('Failed to delete budget');
}

export async function batchApplyBudget(
  userId: string,
  allocations: { category: string; amount: number }[],
  month?: string
): Promise<{ success: boolean; budgets: Budget[] }> {
  const res = await fetch(`${BASE_URL}/api/finance/budget/batch-apply`, {
    method: 'POST',
    headers: getHeaders(userId),
    body: JSON.stringify({ allocations, month }),
  });
  if (!res.ok) throw new Error('Failed to apply budget allocations');
  return res.json();
}

// Savings Goals
export async function addSavingsGoal(userId: string, data: Omit<SavingsGoal, 'id' | 'userId' | 'createdAt'>): Promise<SavingsGoal> {
  const res = await fetch(`${BASE_URL}/api/finance/savings`, {
    method: 'POST',
    headers: getHeaders(userId),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create savings goal');
  return res.json();
}

export async function contributeSavingsGoal(
  userId: string,
  goalId: string,
  amount: number,
  note?: string,
  date?: string
): Promise<{ goal: SavingsGoal; contribution: SavingsContribution }> {
  const res = await fetch(`${BASE_URL}/api/finance/savings/${goalId}/contribute`, {
    method: 'POST',
    headers: getHeaders(userId),
    body: JSON.stringify({ amount, note, date }),
  });
  if (!res.ok) throw new Error('Failed to record contribution');
  return res.json();
}

export async function deleteSavingsGoal(userId: string, id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/finance/savings/${id}`, {
    method: 'DELETE',
    headers: getHeaders(userId),
  });
  if (!res.ok) throw new Error('Failed to delete savings goal');
}

// AI Advisor Endpoints
export async function askAIAdvisor(userId: string, message: string): Promise<{ reply: string; model: string }> {
  const res = await fetch(`${BASE_URL}/api/advisor/chat`, {
    method: 'POST',
    headers: getHeaders(userId),
    body: JSON.stringify({ message }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'AI advisor request failed');
  }
  return res.json();
}

export async function generateAIBudget(userId: string, strategy?: string): Promise<AIBudgetResponse> {
  const res = await fetch(`${BASE_URL}/api/advisor/generate-budget`, {
    method: 'POST',
    headers: getHeaders(userId),
    body: JSON.stringify({ strategy }),
  });
  if (!res.ok) throw new Error('Failed to generate budget');
  return res.json();
}

export async function analyzeAISpending(userId: string): Promise<AISpendingResponse> {
  const res = await fetch(`${BASE_URL}/api/advisor/analyze-spending`, {
    method: 'POST',
    headers: getHeaders(userId),
  });
  if (!res.ok) throw new Error('Failed to analyze spending');
  return res.json();
}

export async function getAISavingsRecommendations(userId: string): Promise<AISavingsResponse> {
  const res = await fetch(`${BASE_URL}/api/advisor/savings-recommendations`, {
    method: 'POST',
    headers: getHeaders(userId),
  });
  if (!res.ok) throw new Error('Failed to generate savings guidance');
  return res.json();
}

export async function evaluateAIHealth(userId: string): Promise<AIHealthResponse> {
  const res = await fetch(`${BASE_URL}/api/advisor/health-evaluation`, {
    method: 'POST',
    headers: getHeaders(userId),
  });
  if (!res.ok) throw new Error('Failed to evaluate financial health');
  return res.json();
}
