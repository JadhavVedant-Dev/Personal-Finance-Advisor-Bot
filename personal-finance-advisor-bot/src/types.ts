export interface User {
  id: string;
  name: string;
  email: string;
  currency: string;
  monthlySavingsTarget: number;
  monthlyBudgetLimit: number;
}

export interface Income {
  id: string;
  userId: string;
  amount: number;
  source: string;
  date: string;
  description: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: string;
  date: string;
  paymentMethod: string;
  description: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  allocatedAmount: number;
  month: string; // YYYY-MM
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
  createdAt: string;
}

export interface SavingsContribution {
  id: string;
  goalId: string;
  userId: string;
  amount: number;
  date: string;
  note: string;
  createdAt: string;
}

export interface CustomCategory {
  id: string;
  userId: string;
  name: string;
  color: string;
}

export interface FinancialData {
  user: User;
  incomes: Income[];
  expenses: Expense[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  savingsContributions: SavingsContribution[];
  customCategories: CustomCategory[];
}

export type ViewType =
  | 'dashboard'
  | 'income'
  | 'expenses'
  | 'budget'
  | 'savings'
  | 'advisor'
  | 'reports'
  | 'flask_code';

export interface BudgetAllocation {
  category: string;
  amount: number;
  percentage: number;
  rationale: string;
}

export interface AIBudgetResponse {
  strategyName: string;
  summary: string;
  projectedSavings: number;
  allocations: BudgetAllocation[];
  keyTips: string[];
}

export interface SpendingInsight {
  category: string;
  observation: string;
  impact: 'High' | 'Medium' | 'Low';
  action: string;
}

export interface OverspendingAlert {
  category: string;
  allocated: number;
  spent: number;
  remedy: string;
}

export interface AISpendingResponse {
  topSpendingCategory: string;
  unnecessarySpendingEstimate: number;
  riskRating: 'LOW' | 'MODERATE' | 'HIGH';
  spendingInsights: SpendingInsight[];
  overspendingAlerts: OverspendingAlert[];
  potentialMonthlySavings: number;
}

export interface EmergencyFundGuidance {
  monthlyBaselineExpense: number;
  target3Months: number;
  target6Months: number;
  currentSavedEstimate: number;
  monthsProtected: number;
  recommendation: string;
}

export interface SavingsRecommendation {
  title: string;
  potentialSavings: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  description: string;
}

export interface AISavingsResponse {
  emergencyFund: EmergencyFundGuidance;
  recommendations: SavingsRecommendation[];
  savingsRateEvaluation: string;
}

export interface HealthPillar {
  name: string;
  score: number;
  status: 'Excellent' | 'Good' | 'Needs Attention';
  feedback: string;
}

export interface AIHealthResponse {
  overallScore: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  summary: string;
  pillars: HealthPillar[];
  strengths: string[];
  improvementAreas: string[];
  next30DayRoadmap: string[];
}
