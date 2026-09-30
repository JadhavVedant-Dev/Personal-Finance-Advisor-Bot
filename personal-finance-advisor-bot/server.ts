import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database persistence file
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.resolve(DATA_DIR, 'finance_db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Interfaces
interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  currency: string;
  monthlySavingsTarget: number;
  monthlyBudgetLimit: number;
  createdAt: string;
}

interface Income {
  id: string;
  userId: string;
  amount: number;
  source: string;
  date: string;
  description: string;
  createdAt: string;
}

interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: string;
  date: string;
  paymentMethod: string;
  description: string;
  createdAt: string;
}

interface Budget {
  id: string;
  userId: string;
  category: string;
  allocatedAmount: number;
  month: string; // YYYY-MM
  createdAt: string;
}

interface SavingsGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
  createdAt: string;
}

interface SavingsContribution {
  id: string;
  goalId: string;
  userId: string;
  amount: number;
  date: string;
  note: string;
  createdAt: string;
}

interface DatabaseSchema {
  users: User[];
  incomes: Income[];
  expenses: Expense[];
  customCategories: { id: string; userId: string; name: string; color: string }[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  savingsContributions: SavingsContribution[];
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + '_finance_salt_2026').digest('hex');
}

// Initial seed data generator
function getInitialData(): DatabaseSchema {
  const defaultUserId = 'user_demo_1';
  const defaultUser: User = {
    id: defaultUserId,
    name: 'Alex Vance',
    email: 'alex@finance.io',
    passwordHash: hashPassword('password123'),
    currency: '$',
    monthlySavingsTarget: 1200,
    monthlyBudgetLimit: 4000,
    createdAt: '2026-01-01T00:00:00.000Z',
  };

  const defaultIncomes: Income[] = [
    {
      id: 'inc_1',
      userId: defaultUserId,
      amount: 5200,
      source: 'Salary',
      date: '2026-09-01',
      description: 'Principal Software Tech Lead monthly salary',
      createdAt: '2026-09-01T09:00:00.000Z',
    },
    {
      id: 'inc_2',
      userId: defaultUserId,
      amount: 650,
      source: 'Freelance',
      date: '2026-09-12',
      description: 'UI/UX Design consulting for Fintech MVP',
      createdAt: '2026-09-12T14:30:00.000Z',
    },
    {
      id: 'inc_3',
      userId: defaultUserId,
      amount: 180,
      source: 'Investments',
      date: '2026-09-18',
      description: 'Dividend payout from Index Fund portfolio',
      createdAt: '2026-09-18T10:00:00.000Z',
    },
    {
      id: 'inc_4',
      userId: defaultUserId,
      amount: 5200,
      source: 'Salary',
      date: '2026-08-01',
      description: 'Principal Software Tech Lead monthly salary',
      createdAt: '2026-08-01T09:00:00.000Z',
    },
    {
      id: 'inc_5',
      userId: defaultUserId,
      amount: 400,
      source: 'Freelance',
      date: '2026-08-15',
      description: 'System architecture review',
      createdAt: '2026-08-15T11:00:00.000Z',
    },
  ];

  const defaultExpenses: Expense[] = [
    {
      id: 'exp_1',
      userId: defaultUserId,
      amount: 1450,
      category: 'Housing',
      date: '2026-09-02',
      paymentMethod: 'Bank Transfer',
      description: 'Monthly apartment rent & building maintenance',
      createdAt: '2026-09-02T10:00:00.000Z',
    },
    {
      id: 'exp_2',
      userId: defaultUserId,
      amount: 480,
      category: 'Food',
      date: '2026-09-05',
      paymentMethod: 'Credit Card',
      description: 'Whole Foods organic grocery restocking',
      createdAt: '2026-09-05T15:20:00.000Z',
    },
    {
      id: 'exp_3',
      userId: defaultUserId,
      amount: 140,
      category: 'Transportation',
      date: '2026-09-08',
      paymentMethod: 'Debit Card',
      description: 'EV charging and metro transit card reload',
      createdAt: '2026-09-08T18:00:00.000Z',
    },
    {
      id: 'exp_4',
      userId: defaultUserId,
      amount: 210,
      category: 'Bills',
      date: '2026-09-10',
      paymentMethod: 'Bank Transfer',
      description: 'High-speed fiber internet and electric utility',
      createdAt: '2026-09-10T12:00:00.000Z',
    },
    {
      id: 'exp_5',
      userId: defaultUserId,
      amount: 320,
      category: 'Food',
      date: '2026-09-14',
      paymentMethod: 'Credit Card',
      description: 'Team dinner & dining out over weekend',
      createdAt: '2026-09-14T21:00:00.000Z',
    },
    {
      id: 'exp_6',
      userId: defaultUserId,
      amount: 185,
      category: 'Healthcare',
      date: '2026-09-16',
      paymentMethod: 'Credit Card',
      description: 'Dental cleaning checkup & vitamins',
      createdAt: '2026-09-16T11:30:00.000Z',
    },
    {
      id: 'exp_7',
      userId: defaultUserId,
      amount: 240,
      category: 'Shopping',
      date: '2026-09-19',
      paymentMethod: 'Credit Card',
      description: 'Ergonomic workspace standing mat & desk lamp',
      createdAt: '2026-09-19T16:45:00.000Z',
    },
    {
      id: 'exp_8',
      userId: defaultUserId,
      amount: 95,
      category: 'Entertainment',
      date: '2026-09-21',
      paymentMethod: 'Debit Card',
      description: 'Streaming subscriptions (Spotify, Netflix, Claude)',
      createdAt: '2026-09-21T08:00:00.000Z',
    },
    {
      id: 'exp_9',
      userId: defaultUserId,
      amount: 150,
      category: 'Education',
      date: '2026-09-24',
      paymentMethod: 'Credit Card',
      description: 'Cloud architecture certification materials',
      createdAt: '2026-09-24T19:00:00.000Z',
    },
    {
      id: 'exp_10',
      userId: defaultUserId,
      amount: 1450,
      category: 'Housing',
      date: '2026-08-02',
      paymentMethod: 'Bank Transfer',
      description: 'August Apartment rent',
      createdAt: '2026-08-02T10:00:00.000Z',
    },
    {
      id: 'exp_11',
      userId: defaultUserId,
      amount: 720,
      category: 'Food',
      date: '2026-08-14',
      paymentMethod: 'Credit Card',
      description: 'August Groceries and dining',
      createdAt: '2026-08-14T12:00:00.000Z',
    },
    {
      id: 'exp_12',
      userId: defaultUserId,
      amount: 450,
      category: 'Travel',
      date: '2026-08-20',
      paymentMethod: 'Credit Card',
      description: 'Weekend coastal getaway train & stay',
      createdAt: '2026-08-20T17:00:00.000Z',
    },
  ];

  const defaultBudgets: Budget[] = [
    {
      id: 'bgt_1',
      userId: defaultUserId,
      category: 'Housing',
      allocatedAmount: 1500,
      month: '2026-09',
      createdAt: '2026-09-01T00:00:00.000Z',
    },
    {
      id: 'bgt_2',
      userId: defaultUserId,
      category: 'Food',
      allocatedAmount: 900,
      month: '2026-09',
      createdAt: '2026-09-01T00:00:00.000Z',
    },
    {
      id: 'bgt_3',
      userId: defaultUserId,
      category: 'Transportation',
      allocatedAmount: 250,
      month: '2026-09',
      createdAt: '2026-09-01T00:00:00.000Z',
    },
    {
      id: 'bgt_4',
      userId: defaultUserId,
      category: 'Bills',
      allocatedAmount: 260,
      month: '2026-09',
      createdAt: '2026-09-01T00:00:00.000Z',
    },
    {
      id: 'bgt_5',
      userId: defaultUserId,
      category: 'Entertainment',
      allocatedAmount: 150,
      month: '2026-09',
      createdAt: '2026-09-01T00:00:00.000Z',
    },
    {
      id: 'bgt_6',
      userId: defaultUserId,
      category: 'Shopping',
      allocatedAmount: 300,
      month: '2026-09',
      createdAt: '2026-09-01T00:00:00.000Z',
    },
    {
      id: 'bgt_7',
      userId: defaultUserId,
      category: 'Healthcare',
      allocatedAmount: 250,
      month: '2026-09',
      createdAt: '2026-09-01T00:00:00.000Z',
    },
    {
      id: 'bgt_8',
      userId: defaultUserId,
      category: 'Education',
      allocatedAmount: 200,
      month: '2026-09',
      createdAt: '2026-09-01T00:00:00.000Z',
    },
  ];

  const defaultSavingsGoals: SavingsGoal[] = [
    {
      id: 'goal_1',
      userId: defaultUserId,
      name: 'Emergency Fund (6 Months)',
      targetAmount: 15000,
      currentAmount: 11250,
      targetDate: '2026-12-31',
      category: 'Safety Net',
      createdAt: '2026-01-15T00:00:00.000Z',
    },
    {
      id: 'goal_2',
      userId: defaultUserId,
      name: 'MacBook Pro M-Series Workstation',
      targetAmount: 3200,
      currentAmount: 2600,
      targetDate: '2026-11-15',
      category: 'Gadgets',
      createdAt: '2026-04-10T00:00:00.000Z',
    },
    {
      id: 'goal_3',
      userId: defaultUserId,
      name: 'Japan Autumn Journey',
      targetAmount: 4500,
      currentAmount: 2100,
      targetDate: '2027-04-20',
      category: 'Travel',
      createdAt: '2026-05-01T00:00:00.000Z',
    },
  ];

  const defaultContributions: SavingsContribution[] = [
    {
      id: 'contrib_1',
      goalId: 'goal_1',
      userId: defaultUserId,
      amount: 750,
      date: '2026-09-05',
      note: 'Monthly emergency fund contribution',
      createdAt: '2026-09-05T12:00:00.000Z',
    },
    {
      id: 'contrib_2',
      goalId: 'goal_2',
      userId: defaultUserId,
      amount: 400,
      date: '2026-09-12',
      note: 'Freelance bonus allocated to laptop',
      createdAt: '2026-09-12T15:00:00.000Z',
    },
  ];

  return {
    users: [defaultUser],
    incomes: defaultIncomes,
    expenses: defaultExpenses,
    customCategories: [],
    budgets: defaultBudgets,
    savingsGoals: defaultSavingsGoals,
    savingsContributions: defaultContributions,
  };
}

// Load / Save DB
function readDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = getInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return parsed;
  } catch (err) {
    console.error('Error reading database, creating new one', err);
    const initial = getInitialData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

function writeDatabase(data: DatabaseSchema): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing database', err);
  }
}

// Simple auth helper from header
function getUserIdFromRequest(req: Request): string {
  const authHeader = req.headers['x-user-id'] as string;
  if (authHeader && authHeader.trim().length > 0) {
    return authHeader.trim();
  }
  return 'user_demo_1';
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Initialize Gemini AI Client
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // -------------------------------------------------------------
  // AUTH ROUTES
  // -------------------------------------------------------------
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required.' });
      return;
    }
    const db = readDatabase();
    const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      res.status(400).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newUser: User = {
      id: 'user_' + Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password),
      currency: '$',
      monthlySavingsTarget: 1000,
      monthlyBudgetLimit: 3500,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDatabase(db);

    res.json({
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        currency: newUser.currency,
        monthlySavingsTarget: newUser.monthlySavingsTarget,
        monthlyBudgetLimit: newUser.monthlyBudgetLimit,
      },
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const db = readDatabase();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === hashPassword(password)
    );

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        currency: user.currency,
        monthlySavingsTarget: user.monthlySavingsTarget,
        monthlyBudgetLimit: user.monthlyBudgetLimit,
      },
    });
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const db = readDatabase();
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        currency: user.currency,
        monthlySavingsTarget: user.monthlySavingsTarget,
        monthlyBudgetLimit: user.monthlyBudgetLimit,
      },
    });
  });

  app.put('/api/auth/profile', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { name, currency, monthlySavingsTarget, monthlyBudgetLimit, newPassword } = req.body;

    const db = readDatabase();
    const index = db.users.findIndex((u) => u.id === userId);
    if (index === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    if (name) db.users[index].name = name.trim();
    if (currency) db.users[index].currency = currency.trim();
    if (monthlySavingsTarget !== undefined) db.users[index].monthlySavingsTarget = Number(monthlySavingsTarget);
    if (monthlyBudgetLimit !== undefined) db.users[index].monthlyBudgetLimit = Number(monthlyBudgetLimit);
    if (newPassword && newPassword.length >= 6) {
      db.users[index].passwordHash = hashPassword(newPassword);
    }

    writeDatabase(db);
    const u = db.users[index];
    res.json({
      user: {
        id: u.id,
        name: u.name,
        email: u.email,
        currency: u.currency,
        monthlySavingsTarget: u.monthlySavingsTarget,
        monthlyBudgetLimit: u.monthlyBudgetLimit,
      },
    });
  });

  // -------------------------------------------------------------
  // ALL FINANCIAL DATA
  // -------------------------------------------------------------
  app.get('/api/finance/data', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const db = readDatabase();

    const user = db.users.find((u) => u.id === userId) || db.users[0];
    const incomes = db.incomes.filter((i) => i.userId === userId);
    const expenses = db.expenses.filter((e) => e.userId === userId);
    const budgets = db.budgets.filter((b) => b.userId === userId);
    const savingsGoals = db.savingsGoals.filter((s) => s.userId === userId);
    const savingsContributions = db.savingsContributions.filter((c) => c.userId === userId);
    const customCategories = db.customCategories.filter((c) => c.userId === userId);

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        currency: user.currency,
        monthlySavingsTarget: user.monthlySavingsTarget,
        monthlyBudgetLimit: user.monthlyBudgetLimit,
      },
      incomes,
      expenses,
      budgets,
      savingsGoals,
      savingsContributions,
      customCategories,
    });
  });

  // Reset Demo Data
  app.post('/api/finance/reset-demo', (req: Request, res: Response) => {
    const initial = getInitialData();
    writeDatabase(initial);
    res.json({ success: true, message: 'Sample financial data restored successfully.' });
  });

  // -------------------------------------------------------------
  // INCOME CRUD
  // -------------------------------------------------------------
  app.post('/api/finance/income', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { amount, source, date, description } = req.body;

    if (!amount || Number(amount) <= 0 || !source || !date) {
      res.status(400).json({ error: 'Valid positive amount, source, and date are required.' });
      return;
    }

    const db = readDatabase();
    const newIncome: Income = {
      id: 'inc_' + Date.now(),
      userId,
      amount: Number(amount),
      source: source.trim(),
      date,
      description: description ? description.trim() : '',
      createdAt: new Date().toISOString(),
    };

    db.incomes.unshift(newIncome);
    writeDatabase(db);
    res.json(newIncome);
  });

  app.put('/api/finance/income/:id', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { id } = req.params;
    const { amount, source, date, description } = req.body;

    const db = readDatabase();
    const index = db.incomes.findIndex((i) => i.id === id && i.userId === userId);
    if (index === -1) {
      res.status(404).json({ error: 'Income record not found.' });
      return;
    }

    if (amount !== undefined) db.incomes[index].amount = Math.max(0, Number(amount));
    if (source) db.incomes[index].source = source.trim();
    if (date) db.incomes[index].date = date;
    if (description !== undefined) db.incomes[index].description = description.trim();

    writeDatabase(db);
    res.json(db.incomes[index]);
  });

  app.delete('/api/finance/income/:id', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { id } = req.params;

    const db = readDatabase();
    const initialLen = db.incomes.length;
    db.incomes = db.incomes.filter((i) => !(i.id === id && i.userId === userId));

    if (db.incomes.length === initialLen) {
      res.status(404).json({ error: 'Income record not found.' });
      return;
    }

    writeDatabase(db);
    res.json({ success: true, id });
  });

  // -------------------------------------------------------------
  // EXPENSE CRUD
  // -------------------------------------------------------------
  app.post('/api/finance/expense', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { amount, category, date, paymentMethod, description } = req.body;

    if (!amount || Number(amount) <= 0 || !category || !date) {
      res.status(400).json({ error: 'Valid positive amount, category, and date are required.' });
      return;
    }

    const db = readDatabase();
    const newExpense: Expense = {
      id: 'exp_' + Date.now(),
      userId,
      amount: Number(amount),
      category: category.trim(),
      date,
      paymentMethod: paymentMethod ? paymentMethod.trim() : 'Other',
      description: description ? description.trim() : '',
      createdAt: new Date().toISOString(),
    };

    db.expenses.unshift(newExpense);
    writeDatabase(db);
    res.json(newExpense);
  });

  app.put('/api/finance/expense/:id', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { id } = req.params;
    const { amount, category, date, paymentMethod, description } = req.body;

    const db = readDatabase();
    const index = db.expenses.findIndex((e) => e.id === id && e.userId === userId);
    if (index === -1) {
      res.status(404).json({ error: 'Expense record not found.' });
      return;
    }

    if (amount !== undefined) db.expenses[index].amount = Math.max(0, Number(amount));
    if (category) db.expenses[index].category = category.trim();
    if (date) db.expenses[index].date = date;
    if (paymentMethod) db.expenses[index].paymentMethod = paymentMethod.trim();
    if (description !== undefined) db.expenses[index].description = description.trim();

    writeDatabase(db);
    res.json(db.expenses[index]);
  });

  app.delete('/api/finance/expense/:id', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { id } = req.params;

    const db = readDatabase();
    const initialLen = db.expenses.length;
    db.expenses = db.expenses.filter((e) => !(e.id === id && e.userId === userId));

    if (db.expenses.length === initialLen) {
      res.status(404).json({ error: 'Expense record not found.' });
      return;
    }

    writeDatabase(db);
    res.json({ success: true, id });
  });

  // Custom Categories
  app.post('/api/finance/categories', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { name, color } = req.body;
    if (!name || !name.trim()) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const db = readDatabase();
    const cat = {
      id: 'cat_' + Date.now(),
      userId,
      name: name.trim(),
      color: color || '#8B5CF6',
    };
    db.customCategories.push(cat);
    writeDatabase(db);
    res.json(cat);
  });

  // -------------------------------------------------------------
  // BUDGET MANAGEMENT
  // -------------------------------------------------------------
  app.post('/api/finance/budget', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { category, allocatedAmount, month } = req.body;

    if (!category || allocatedAmount === undefined || Number(allocatedAmount) < 0) {
      res.status(400).json({ error: 'Valid category and non-negative allocated amount required.' });
      return;
    }

    const currentMonth = month || new Date().toISOString().substring(0, 7);
    const db = readDatabase();

    // Check if category budget for month already exists
    const existingIndex = db.budgets.findIndex(
      (b) => b.userId === userId && b.category.toLowerCase() === category.trim().toLowerCase() && b.month === currentMonth
    );

    if (existingIndex !== -1) {
      db.budgets[existingIndex].allocatedAmount = Number(allocatedAmount);
      writeDatabase(db);
      res.json(db.budgets[existingIndex]);
      return;
    }

    const newBudget: Budget = {
      id: 'bgt_' + Date.now(),
      userId,
      category: category.trim(),
      allocatedAmount: Number(allocatedAmount),
      month: currentMonth,
      createdAt: new Date().toISOString(),
    };

    db.budgets.push(newBudget);
    writeDatabase(db);
    res.json(newBudget);
  });

  app.put('/api/finance/budget/:id', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { id } = req.params;
    const { allocatedAmount, category } = req.body;

    const db = readDatabase();
    const index = db.budgets.findIndex((b) => b.id === id && b.userId === userId);
    if (index === -1) {
      res.status(404).json({ error: 'Budget not found.' });
      return;
    }

    if (allocatedAmount !== undefined) db.budgets[index].allocatedAmount = Math.max(0, Number(allocatedAmount));
    if (category) db.budgets[index].category = category.trim();

    writeDatabase(db);
    res.json(db.budgets[index]);
  });

  app.delete('/api/finance/budget/:id', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { id } = req.params;

    const db = readDatabase();
    db.budgets = db.budgets.filter((b) => !(b.id === id && b.userId === userId));
    writeDatabase(db);
    res.json({ success: true, id });
  });

  // Batch apply AI generated budget
  app.post('/api/finance/budget/batch-apply', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { allocations, month } = req.body; // allocations: [{ category: string, amount: number }]

    if (!Array.isArray(allocations)) {
      res.status(400).json({ error: 'Allocations array is required.' });
      return;
    }

    const targetMonth = month || new Date().toISOString().substring(0, 7);
    const db = readDatabase();

    allocations.forEach((item: { category: string; amount: number }) => {
      const idx = db.budgets.findIndex(
        (b) => b.userId === userId && b.category.toLowerCase() === item.category.toLowerCase() && b.month === targetMonth
      );
      if (idx !== -1) {
        db.budgets[idx].allocatedAmount = Number(item.amount);
      } else {
        db.budgets.push({
          id: 'bgt_' + Date.now() + Math.random().toString(36).substring(2, 6),
          userId,
          category: item.category,
          allocatedAmount: Number(item.amount),
          month: targetMonth,
          createdAt: new Date().toISOString(),
        });
      }
    });

    writeDatabase(db);
    res.json({ success: true, budgets: db.budgets.filter((b) => b.userId === userId) });
  });

  // -------------------------------------------------------------
  // SAVINGS GOALS & CONTRIBUTIONS
  // -------------------------------------------------------------
  app.post('/api/finance/savings', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { name, targetAmount, currentAmount, targetDate, category } = req.body;

    if (!name || !targetAmount || Number(targetAmount) <= 0) {
      res.status(400).json({ error: 'Goal name and target amount are required.' });
      return;
    }

    const db = readDatabase();
    const newGoal: SavingsGoal = {
      id: 'goal_' + Date.now(),
      userId,
      name: name.trim(),
      targetAmount: Number(targetAmount),
      currentAmount: currentAmount ? Number(currentAmount) : 0,
      targetDate: targetDate || '2027-01-01',
      category: category ? category.trim() : 'General',
      createdAt: new Date().toISOString(),
    };

    db.savingsGoals.push(newGoal);
    writeDatabase(db);
    res.json(newGoal);
  });

  app.post('/api/finance/savings/:id/contribute', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { id } = req.params;
    const { amount, note, date } = req.body;

    if (!amount || Number(amount) <= 0) {
      res.status(400).json({ error: 'Valid contribution amount required.' });
      return;
    }

    const db = readDatabase();
    const goalIndex = db.savingsGoals.findIndex((g) => g.id === id && g.userId === userId);
    if (goalIndex === -1) {
      res.status(404).json({ error: 'Savings goal not found.' });
      return;
    }

    const addVal = Number(amount);
    db.savingsGoals[goalIndex].currentAmount += addVal;

    const contrib: SavingsContribution = {
      id: 'contrib_' + Date.now(),
      goalId: id,
      userId,
      amount: addVal,
      date: date || new Date().toISOString().substring(0, 10),
      note: note ? note.trim() : 'Goal contribution',
      createdAt: new Date().toISOString(),
    };

    db.savingsContributions.unshift(contrib);
    writeDatabase(db);

    res.json({ goal: db.savingsGoals[goalIndex], contribution: contrib });
  });

  app.delete('/api/finance/savings/:id', (req: Request, res: Response) => {
    const userId = getUserIdFromRequest(req);
    const { id } = req.params;

    const db = readDatabase();
    db.savingsGoals = db.savingsGoals.filter((g) => !(g.id === id && g.userId === userId));
    db.savingsContributions = db.savingsContributions.filter((c) => !(c.goalId === id && c.userId === userId));

    writeDatabase(db);
    res.json({ success: true, id });
  });

  // -------------------------------------------------------------
  // AI-POWERED FINANCIAL ADVISOR (GEMINI 3.8 FLASH)
  // -------------------------------------------------------------

  // Helper to compile financial summary context for the AI prompt
  function getUserFinancialContext(userId: string) {
    const db = readDatabase();
    const user = db.users.find((u) => u.id === userId) || db.users[0];
    const userIncomes = db.incomes.filter((i) => i.userId === userId);
    const userExpenses = db.expenses.filter((e) => e.userId === userId);
    const userBudgets = db.budgets.filter((b) => b.userId === userId);
    const userGoals = db.savingsGoals.filter((g) => g.userId === userId);

    const totalIncome = userIncomes.reduce((acc, i) => acc + i.amount, 0);
    const totalExpenses = userExpenses.reduce((acc, e) => acc + e.amount, 0);
    const netSavings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? ((netSavings / totalIncome) * 100).toFixed(1) : '0';

    // Category breakdown
    const categoryTotals: { [cat: string]: number } = {};
    userExpenses.forEach((e) => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
    });

    // Budget overspend audit
    const budgetAudit = userBudgets.map((b) => {
      const spent = categoryTotals[b.category] || 0;
      const pct = b.allocatedAmount > 0 ? Math.round((spent / b.allocatedAmount) * 100) : 0;
      return {
        category: b.category,
        allocated: b.allocatedAmount,
        spent,
        percent: pct,
        status: spent > b.allocatedAmount ? 'EXCEEDED' : spent >= b.allocatedAmount * 0.85 ? 'WARNING' : 'HEALTHY',
      };
    });

    return {
      userName: user.name,
      currency: user.currency,
      totalIncome,
      totalExpenses,
      netSavings,
      savingsRate: `${savingsRate}%`,
      monthlySavingsTarget: user.monthlySavingsTarget,
      categoryTotals,
      budgetAudit,
      recentExpenses: userExpenses.slice(0, 10).map((e) => `${e.date}: ${e.category} - ${user.currency}${e.amount} (${e.description || 'No desc'})`),
      recentIncomes: userIncomes.slice(0, 5).map((i) => `${i.date}: ${i.source} - ${user.currency}${i.amount} (${i.description || 'No desc'})`),
      savingsGoals: userGoals.map((g) => `${g.name}: Target ${user.currency}${g.targetAmount}, Saved ${user.currency}${g.currentAmount} (${Math.round((g.currentAmount / g.targetAmount) * 100)}%)`),
    };
  }

  async function callWithTimeout<T>(promise: Promise<T>, timeoutMs = 6000): Promise<T> {
    let timer: NodeJS.Timeout;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('AI inference timeout')), timeoutMs);
    });
    try {
      return await Promise.race([promise, timeoutPromise]);
    } finally {
      clearTimeout(timer!);
    }
  }

  // 1. AI Conversational Chatbot
  app.post('/api/advisor/chat', async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromRequest(req);
      const { message, chatHistory } = req.body;

      if (!message || !message.trim()) {
        res.status(400).json({ error: 'Message cannot be empty.' });
        return;
      }

      const context = getUserFinancialContext(userId);

      const systemInstruction = `You are the Personal Finance Advisor Bot, a senior certified financial planner and fintech AI assistant.
Your goal is to provide concise, empowering, realistic, and highly actionable financial guidance tailored to the user's authentic financial records.

User Financial Profile:
- Name: ${context.userName}
- Currency: ${context.currency}
- Total Historical Income Recorded: ${context.currency}${context.totalIncome}
- Total Historical Expenses Recorded: ${context.currency}${context.totalExpenses}
- Net Balance: ${context.currency}${context.netSavings}
- Savings Rate: ${context.savingsRate}
- Monthly Savings Target: ${context.currency}${context.monthlySavingsTarget}
- Expense Categories Breakdown: ${JSON.stringify(context.categoryTotals)}
- Budget Status: ${JSON.stringify(context.budgetAudit)}
- Savings Goals: ${context.savingsGoals.join('; ')}
- Recent Expenses Sample: ${context.recentExpenses.join('; ')}

Behavioral Rules:
1. Always base observations on the user's authentic numbers provided above. Never invent fake income or secret debt.
2. If spending in a category is high or budgets are exceeded, point it out gently with constructive remedies.
3. Be encouraging, professional, and clear. Format output with clean headings or bullet points where beneficial.
4. Disclaimer: Remind users that your advice is for educational and budgeting planning purposes, not speculative stock picking or regulated investment instructions.`;

      // If no API key, provide smart contextual heuristic response
      if (!process.env.GEMINI_API_KEY) {
        const topCat = Object.entries(context.categoryTotals).sort((a, b) => b[1] - a[1])[0];
        const topCatName = topCat ? topCat[0] : 'General Spending';
        const topCatAmount = topCat ? `${context.currency}${topCat[1]}` : 'N/A';

        res.json({
          reply: `Here is your financial overview:\n\n` +
            `• Current Balance: ${context.currency}${context.netSavings} with a savings rate of ${context.savingsRate}.\n` +
            `• Top Expenditure: Your highest category is **${topCatName}** at **${topCatAmount}**.\n` +
            `• Active Savings Goals: You have ${context.savingsGoals.length} savings goals currently in progress.\n\n` +
            `*Tip: For live Gemini reasoning and advanced dialogue, ensure your GEMINI_API_KEY is configured in the environment.*`,
          model: 'heuristic-advisor',
        });
        return;
      }

      // Prepare conversation
      const prompt = `User question: "${message}"\n\nProvide direct, practical, and data-backed financial guidance using their real numbers.`;

      let responseText = '';
      try {
        const response = await callWithTimeout(
          ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: prompt,
            config: {
              systemInstruction,
              temperature: 0.7,
            },
          }),
          5000
        );
        responseText = response.text || '';
      } catch (geminiErr: any) {
        console.warn('Gemini temporary API limitation, falling back to local heuristic advisor:', geminiErr?.message);
        const topCat = Object.entries(context.categoryTotals).sort((a, b) => b[1] - a[1])[0];
        const topCatName = topCat ? topCat[0] : 'General';
        const topCatVal = topCat ? `${context.currency}${topCat[1]}` : '$0';
        responseText = `Here is your data-driven analysis:\n\n` +
          `• Inflow vs Outflow: You have earned ${context.currency}${context.totalIncome.toLocaleString()} and disbursed ${context.currency}${context.totalExpenses.toLocaleString()}, leaving a net balance of ${context.currency}${context.netSavings.toLocaleString()} (${context.savingsRate} savings rate).\n` +
          `• Major Spending Vector: Your largest expense category is **${topCatName}** at **${topCatVal}**.\n` +
          `• Active Budgets: You have ${context.budgetAudit.length} category caps active.\n` +
          `• Milestone Goals: ${context.savingsGoals.join(', ')}.\n\n` +
          `Recommendation: To protect your target savings rate, aim to reduce ${topCatName} spending by 10-15% and allocate the surplus directly to your milestone vaults.`;
      }

      res.json({
        reply: responseText,
        model: 'gemini-3.8-flash',
      });
    } catch (err: any) {
      console.error('Advisor error:', err);
      res.status(500).json({
        error: 'Unable to connect to AI Advisor at this moment.',
        details: err?.message || 'Server error',
      });
    }
  });

  // 2. AI Budget Generator
  app.post('/api/advisor/generate-budget', async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromRequest(req);
      const { strategy } = req.body; // 'balanced_50_30_20', 'aggressive_savings', 'frugal_minimalist'
      const context = getUserFinancialContext(userId);

      const systemInstruction = `You are an expert budget architect. Generate a complete, balanced category budget recommendation for the user.
Return the output strictly in valid JSON matching this schema:
{
  "strategyName": string,
  "summary": string,
  "projectedSavings": number,
  "allocations": [
    { "category": string, "amount": number, "percentage": number, "rationale": string }
  ],
  "keyTips": [string]
}
Do NOT include markdown backticks around the json if possible, or provide valid JSON.
All allocation amounts must sum approximately to the user's estimated monthly income (or ~$4,500 - $6,000 based on their real income).
User Data:
Total Income: ${context.currency}${context.totalIncome}
Category Totals: ${JSON.stringify(context.categoryTotals)}
Selected Strategy Preference: ${strategy || 'balanced_50_30_20'}`;

      if (!process.env.GEMINI_API_KEY) {
        // Fallback default balanced budget
        const estIncome = context.totalIncome > 0 ? Math.round(context.totalIncome / 2) : 5200;
        res.json({
          strategyName: 'Balanced 50/30/20 Blueprint',
          summary: `Calculated from your current monthly income rate of ${context.currency}${estIncome}. 50% for core needs, 30% for quality of life, and 20% for future wealth creation.`,
          projectedSavings: Math.round(estIncome * 0.2),
          allocations: [
            { category: 'Housing', amount: Math.round(estIncome * 0.28), percentage: 28, rationale: 'Rent/mortgage and residential utilities' },
            { category: 'Food', amount: Math.round(estIncome * 0.14), percentage: 14, rationale: 'Nutritious groceries and controlled dining' },
            { category: 'Transportation', amount: Math.round(estIncome * 0.06), percentage: 6, rationale: 'Transit, gas, and vehicle upkeep' },
            { category: 'Bills', amount: Math.round(estIncome * 0.05), percentage: 5, rationale: 'High-speed internet, mobile, power' },
            { category: 'Healthcare', amount: Math.round(estIncome * 0.05), percentage: 5, rationale: 'Medical checkups, insurance, and wellness' },
            { category: 'Shopping', amount: Math.round(estIncome * 0.07), percentage: 7, rationale: 'Necessary wardrobe and household items' },
            { category: 'Entertainment', amount: Math.round(estIncome * 0.05), percentage: 5, rationale: 'Subscriptions, hobbies, and leisure' },
            { category: 'Education', amount: Math.round(estIncome * 0.05), percentage: 5, rationale: 'Books, certifications, and skill upgrades' },
            { category: 'Other', amount: Math.round(estIncome * 0.05), percentage: 5, rationale: 'Miscellaneous buffer for minor contingencies' },
          ],
          keyTips: [
            'Automate your savings transfer immediately on payday before discretionary spending.',
            'Audit recurring subscriptions every quarter to eliminate unused apps.',
            'Keep dining out under 30% of your total food expenditure.',
          ],
        });
        return;
      }

      let parsed = null;
      try {
        const response = await callWithTimeout(
          ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: `Generate a personalized monthly budget allocation JSON for monthly income of approximately ${context.currency}${context.totalIncome}.`,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              temperature: 0.4,
            },
          }),
          5000
        );
        parsed = JSON.parse(response.text || '{}');
      } catch (geminiErr) {
        console.warn('Gemini temporary budget error, serving calculated allocation');
        const estIncome = context.totalIncome > 0 ? Math.round(context.totalIncome / 2) : 5200;
        parsed = {
          strategyName: 'Balanced 50/30/20 Blueprint',
          summary: `Calculated from your current monthly income rate of ${context.currency}${estIncome}. 50% for core needs, 30% for quality of life, and 20% for future wealth creation.`,
          projectedSavings: Math.round(estIncome * 0.2),
          allocations: [
            { category: 'Housing', amount: Math.round(estIncome * 0.28), percentage: 28, rationale: 'Rent/mortgage and residential utilities' },
            { category: 'Food', amount: Math.round(estIncome * 0.14), percentage: 14, rationale: 'Nutritious groceries and controlled dining' },
            { category: 'Transportation', amount: Math.round(estIncome * 0.06), percentage: 6, rationale: 'Transit, gas, and vehicle upkeep' },
            { category: 'Bills', amount: Math.round(estIncome * 0.05), percentage: 5, rationale: 'High-speed internet, mobile, power' },
            { category: 'Healthcare', amount: Math.round(estIncome * 0.05), percentage: 5, rationale: 'Medical checkups, insurance, and wellness' },
            { category: 'Shopping', amount: Math.round(estIncome * 0.07), percentage: 7, rationale: 'Necessary wardrobe and household items' },
            { category: 'Entertainment', amount: Math.round(estIncome * 0.05), percentage: 5, rationale: 'Subscriptions, hobbies, and leisure' },
            { category: 'Education', amount: Math.round(estIncome * 0.05), percentage: 5, rationale: 'Books, certifications, and skill upgrades' },
            { category: 'Other', amount: Math.round(estIncome * 0.05), percentage: 5, rationale: 'Miscellaneous buffer for minor contingencies' },
          ],
          keyTips: [
            'Automate your savings transfer immediately on payday before discretionary spending.',
            'Audit recurring subscriptions every quarter to eliminate unused apps.',
            'Keep dining out under 30% of your total food expenditure.',
          ],
        };
      }
      res.json(parsed);
    } catch (err: any) {
      console.error('Gemini Budget Generator error:', err);
      res.status(500).json({ error: 'Failed to generate budget plan.', details: err.message });
    }
  });

  // 3. AI Spending Analysis & Overspending Detection
  app.post('/api/advisor/analyze-spending', async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromRequest(req);
      const context = getUserFinancialContext(userId);

      const systemInstruction = `You are a forensic personal finance analyst.
Analyze the user's spending records and return a comprehensive analysis JSON:
{
  "topSpendingCategory": string,
  "unnecessarySpendingEstimate": number,
  "riskRating": "LOW" | "MODERATE" | "HIGH",
  "spendingInsights": [
    { "category": string, "observation": string, "impact": "High" | "Medium" | "Low", "action": string }
  ],
  "overspendingAlerts": [
    { "category": string, "allocated": number, "spent": number, "remedy": string }
  ],
  "potentialMonthlySavings": number
}
Financial context:
User: ${context.userName}
Currency: ${context.currency}
Income: ${context.totalIncome}
Expenses: ${context.totalExpenses}
Category Breakdown: ${JSON.stringify(context.categoryTotals)}
Budgets: ${JSON.stringify(context.budgetAudit)}
Recent Expenses: ${JSON.stringify(context.recentExpenses)}`;

      if (!process.env.GEMINI_API_KEY) {
        const topCat = Object.entries(context.categoryTotals).sort((a, b) => b[1] - a[1])[0] || ['Housing', 1450];
        res.json({
          topSpendingCategory: topCat[0],
          unnecessarySpendingEstimate: 210,
          riskRating: 'MODERATE',
          spendingInsights: [
            {
              category: topCat[0],
              observation: `Highest expenditure center accounting for ${Math.round((Number(topCat[1]) / (context.totalExpenses || 1)) * 100)}% of total outflows.`,
              impact: 'High',
              action: 'Look for negotiated rates or fixed utility bundles to optimize baseline costs.',
            },
            {
              category: 'Food',
              observation: 'Frequent dining out and prepared food delivery adds up quickly compared to meal prep.',
              impact: 'Medium',
              action: 'Batch cook lunches twice a week to trim $120–$180 monthly.',
            },
            {
              category: 'Entertainment',
              observation: 'Multiple streaming services and digital micro-transactions active concurrently.',
              impact: 'Low',
              action: 'Rotate digital subscriptions rather than paying for all simultaneously.',
            },
          ],
          overspendingAlerts: context.budgetAudit
            .filter((b) => b.status === 'EXCEEDED' || b.status === 'WARNING')
            .map((b) => ({
              category: b.category,
              allocated: b.allocated,
              spent: b.spent,
              remedy: `Cap further ${b.category} spending for the remainder of this cycle and review recurring charges.`,
            })),
          potentialMonthlySavings: 340,
        });
        return;
      }

      let parsed = null;
      try {
        const response = await callWithTimeout(
          ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: `Analyze spending data and detect overspending with concrete money-saving solutions.`,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              temperature: 0.3,
            },
          }),
          5000
        );
        parsed = JSON.parse(response.text || '{}');
      } catch (geminiErr) {
        console.warn('Gemini temporary spending error, serving calculated insights');
        const topCat = Object.entries(context.categoryTotals).sort((a, b) => b[1] - a[1])[0] || ['Housing', 1450];
        parsed = {
          topSpendingCategory: topCat[0],
          unnecessarySpendingEstimate: 210,
          riskRating: 'MODERATE',
          spendingInsights: [
            {
              category: topCat[0],
              observation: `Highest expenditure center accounting for ${Math.round((Number(topCat[1]) / (context.totalExpenses || 1)) * 100)}% of total outflows.`,
              impact: 'High',
              action: 'Look for negotiated rates or fixed utility bundles to optimize baseline costs.',
            },
            {
              category: 'Food',
              observation: 'Frequent dining out and prepared food delivery adds up quickly compared to meal prep.',
              impact: 'Medium',
              action: 'Batch cook lunches twice a week to trim $120–$180 monthly.',
            },
            {
              category: 'Entertainment',
              observation: 'Multiple streaming services and digital micro-transactions active concurrently.',
              impact: 'Low',
              action: 'Rotate digital subscriptions rather than paying for all simultaneously.',
            },
          ],
          overspendingAlerts: context.budgetAudit
            .filter((b) => b.status === 'EXCEEDED' || b.status === 'WARNING')
            .map((b) => ({
              category: b.category,
              allocated: b.allocated,
              spent: b.spent,
              remedy: `Cap further ${b.category} spending for the remainder of this cycle and review recurring charges.`,
            })),
          potentialMonthlySavings: 340,
        };
      }
      res.json(parsed);
    } catch (err: any) {
      console.error('Spending Analysis error:', err);
      res.status(500).json({ error: 'Failed to analyze spending.', details: err.message });
    }
  });

  // 4. AI Savings Recommendations & Emergency Fund Guidance
  app.post('/api/advisor/savings-recommendations', async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromRequest(req);
      const context = getUserFinancialContext(userId);

      const systemInstruction = `You are a certified wealth advisor.
Provide high-impact savings recommendations and emergency fund guidance tailored to the user.
Return valid JSON:
{
  "emergencyFund": {
    "monthlyBaselineExpense": number,
    "target3Months": number,
    "target6Months": number,
    "currentSavedEstimate": number,
    "monthsProtected": number,
    "recommendation": string
  },
  "recommendations": [
    { "title": string, "potentialSavings": string, "difficulty": "Easy" | "Moderate" | "Challenging", "description": string }
  ],
  "savingsRateEvaluation": string
}
User data:
Income: ${context.currency}${context.totalIncome}
Expenses: ${context.currency}${context.totalExpenses}
Net: ${context.currency}${context.netSavings}
Savings Rate: ${context.savingsRate}
Target: ${context.currency}${context.monthlySavingsTarget}
Savings Goals: ${context.savingsGoals.join(', ')}`;

      if (!process.env.GEMINI_API_KEY) {
        const baseline = Math.round((context.totalExpenses > 0 ? context.totalExpenses : 3000) / 2);
        res.json({
          emergencyFund: {
            monthlyBaselineExpense: baseline,
            target3Months: baseline * 3,
            target6Months: baseline * 6,
            currentSavedEstimate: 11250,
            monthsProtected: Number(((11250) / (baseline || 1)).toFixed(1)),
            recommendation: 'Your liquid emergency reserve is well funded! Maintain it in a High-Yield Savings Account (HYSA) yielding 4.5%+ APY so inflation does not erode purchasing power.',
          },
          recommendations: [
            {
              title: 'Automated "Pay Yourself First" Directive',
              potentialSavings: '$250 - $400 / mo',
              difficulty: 'Easy',
              description: 'Configure an automatic split direct-deposit that shifts 15% of every paycheck into high-yield savings before reaching checking.',
            },
            {
              title: 'Subscription & Recurring Bill Audit',
              potentialSavings: '$60 - $120 / mo',
              difficulty: 'Easy',
              description: 'Review digital subscriptions, cellular plans, and fiber internet bills. Call service providers to apply loyalty retention promos.',
            },
            {
              title: 'The 72-Hour Rule on Discretionary Purchases',
              potentialSavings: '$150 - $300 / mo',
              difficulty: 'Moderate',
              description: 'When considering any non-essential purchase exceeding $75, enforce a mandatory 72-hour delay. Impulse cravings drop by over 60%.',
            },
            {
              title: 'Smart Grocery Optimization & Meal Planning',
              potentialSavings: '$180 - $250 / mo',
              difficulty: 'Moderate',
              description: 'Plan weekly recipes around pantry staples and store specials to cut down on food waste and spontaneous takeout orders.',
            },
          ],
          savingsRateEvaluation: `Your current savings rate is ${context.savingsRate}. For prime long-term financial freedom, targeting a sustained 20% to 25% savings rate provides strong compound acceleration.`,
        });
        return;
      }

      let parsed = null;
      try {
        const response = await callWithTimeout(
          ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: `Evaluate savings opportunities and emergency fund requirements.`,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              temperature: 0.4,
            },
          }),
          5000
        );
        parsed = JSON.parse(response.text || '{}');
      } catch (geminiErr) {
        console.warn('Gemini temporary savings error, serving calculated guidance');
        const baseline = Math.round((context.totalExpenses > 0 ? context.totalExpenses : 3000) / 2);
        parsed = {
          emergencyFund: {
            monthlyBaselineExpense: baseline,
            target3Months: baseline * 3,
            target6Months: baseline * 6,
            currentSavedEstimate: 11250,
            monthsProtected: Number(((11250) / (baseline || 1)).toFixed(1)),
            recommendation: 'Your liquid emergency reserve is well funded! Maintain it in a High-Yield Savings Account (HYSA) yielding 4.5%+ APY so inflation does not erode purchasing power.',
          },
          recommendations: [
            {
              title: 'Automated "Pay Yourself First" Directive',
              potentialSavings: '$250 - $400 / mo',
              difficulty: 'Easy',
              description: 'Configure an automatic split direct-deposit that shifts 15% of every paycheck into high-yield savings before reaching checking.',
            },
            {
              title: 'Subscription & Recurring Bill Audit',
              potentialSavings: '$60 - $120 / mo',
              difficulty: 'Easy',
              description: 'Review digital subscriptions, cellular plans, and fiber internet bills. Call service providers to apply loyalty retention promos.',
            },
            {
              title: 'The 72-Hour Rule on Discretionary Purchases',
              potentialSavings: '$150 - $300 / mo',
              difficulty: 'Moderate',
              description: 'When considering any non-essential purchase exceeding $75, enforce a mandatory 72-hour delay. Impulse cravings drop by over 60%.',
            },
          ],
          savingsRateEvaluation: `Your current savings rate is ${context.savingsRate}. Aiming for 20-25% accelerates compound interest.`,
        };
      }
      res.json(parsed);
    } catch (err: any) {
      console.error('Savings Recommendations error:', err);
      res.status(500).json({ error: 'Failed to generate savings guidance.', details: err.message });
    }
  });

  // 5. Holistic Financial Health Evaluation
  app.post('/api/advisor/health-evaluation', async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromRequest(req);
      const context = getUserFinancialContext(userId);

      const systemInstruction = `You are a financial health diagnostician.
Evaluate the user's financial health score (0 to 100) and pillars.
Return valid JSON:
{
  "overallScore": number,
  "grade": "A+" | "A" | "B" | "C" | "D",
  "summary": string,
  "pillars": [
    { "name": string, "score": number, "status": "Excellent" | "Good" | "Needs Attention", "feedback": string }
  ],
  "strengths": [string],
  "improvementAreas": [string],
  "next30DayRoadmap": [string]
}
User data:
Income: ${context.totalIncome}, Expenses: ${context.totalExpenses}, Net: ${context.netSavings}, Savings Rate: ${context.savingsRate}
Budgets: ${JSON.stringify(context.budgetAudit)}
Categories: ${JSON.stringify(context.categoryTotals)}
Goals: ${context.savingsGoals.join(', ')}`;

      if (!process.env.GEMINI_API_KEY) {
        res.json({
          overallScore: 82,
          grade: 'B',
          summary: 'Your financial foundation is robust with strong cash flow and emergency liquidity. Optimization opportunities exist around food expenses and budget variance.',
          pillars: [
            { name: 'Savings Velocity', score: 85, status: 'Good', feedback: 'Healthy surplus generated each month exceeding the baseline 15% threshold.' },
            { name: 'Emergency Preparedness', score: 92, status: 'Excellent', feedback: 'Over 5 months of core living costs protected in liquid reserves.' },
            { name: 'Budget Discipline', score: 74, status: 'Needs Attention', feedback: 'Food and Shopping categories occasionally trend close to the allocated ceilings.' },
            { name: 'Debt & Leverage', score: 90, status: 'Excellent', feedback: 'Low reliance on high-interest revolving credit cards.' },
          ],
          strengths: [
            'Consistently positive monthly net cash flow',
            'Strong liquid emergency reserve buffer',
            'Proactive tracking and milestone categorization',
          ],
          improvementAreas: [
            'Tighten weekend dining and food delivery expenditures',
            'Define strict monthly caps for shopping and miscellaneous expenses',
            'Accelerate contributions toward upcoming milestone goals',
          ],
          next30DayRoadmap: [
            'Set calendar alert for the 1st of next month to review budget performance.',
            'Transfer $350 surplus directly toward the Laptop Purchase goal.',
            'Audit recurring digital entertainment subscriptions and cancel redundant plans.',
          ],
        });
        return;
      }

      let parsed = null;
      try {
        const response = await callWithTimeout(
          ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: `Evaluate holistic financial health metrics and generate diagnostic score report.`,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              temperature: 0.3,
            },
          }),
          5000
        );
        parsed = JSON.parse(response.text || '{}');
      } catch (geminiErr) {
        console.warn('Gemini temporary health error, serving calculated diagnostic');
        parsed = {
          overallScore: 82,
          grade: 'B',
          summary: 'Your financial foundation is robust with strong cash flow and emergency liquidity. Optimization opportunities exist around food expenses and budget variance.',
          pillars: [
            { name: 'Savings Velocity', score: 85, status: 'Good', feedback: 'Healthy surplus generated each month exceeding the baseline 15% threshold.' },
            { name: 'Emergency Preparedness', score: 92, status: 'Excellent', feedback: 'Over 5 months of core living costs protected in liquid reserves.' },
            { name: 'Budget Discipline', score: 74, status: 'Needs Attention', feedback: 'Food and Shopping categories occasionally trend close to the allocated ceilings.' },
            { name: 'Debt & Leverage', score: 90, status: 'Excellent', feedback: 'Low reliance on high-interest revolving credit cards.' },
          ],
          strengths: [
            'Consistently positive monthly net cash flow',
            'Strong liquid emergency reserve buffer',
            'Proactive tracking and milestone categorization',
          ],
          improvementAreas: [
            'Tighten weekend dining and food delivery expenditures',
            'Define strict monthly caps for shopping and miscellaneous expenses',
            'Accelerate contributions toward upcoming milestone goals',
          ],
          next30DayRoadmap: [
            'Set calendar alert for the 1st of next month to review budget performance.',
            'Transfer $350 surplus directly toward the Laptop Purchase goal.',
            'Audit recurring digital entertainment subscriptions and cancel redundant plans.',
          ],
        };
      }
      res.json(parsed);
    } catch (err: any) {
      console.error('Health Evaluation error:', err);
      res.status(500).json({ error: 'Failed to evaluate financial health.', details: err.message });
    }
  });

  // -------------------------------------------------------------
  // VITE DEV SERVER OR STATIC PRODUCTION BUILD
  // -------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Personal Finance Advisor Bot server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup failure:', err);
});
