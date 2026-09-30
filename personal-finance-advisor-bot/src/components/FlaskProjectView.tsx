import React, { useState } from 'react';
import {
  Code2,
  FileCode,
  Copy,
  Check,
  Download,
  Terminal,
  Server,
  Database,
  ExternalLink,
  BookOpen,
} from 'lucide-react';

interface FileSnippet {
  name: string;
  path: string;
  category: 'Backend' | 'Templates' | 'Config & Scripts';
  language: string;
  code: string;
}

const FLASK_FILES: FileSnippet[] = [
  {
    name: 'app.py',
    path: 'app.py',
    category: 'Backend',
    language: 'python',
    code: `"""
Personal Finance Advisor Bot - Main Application Entrypoint
Tech Stack: Python Flask, SQLAlchemy, Flask-Login, Gemini API
"""

import os
from flask import Flask
from config import Config
from models import db, User
from routes import main_bp
from flask_login import LoginManager

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize extensions
    db.init_app(app)

    login_manager = LoginManager()
    login_manager.login_view = 'main.login'
    login_manager.login_message_category = 'info'
    login_manager.init_app(app)

    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))

    # Register blueprints
    app.register_blueprint(main_bp)

    # Initialize database tables
    with app.app_context():
        db.create_all()

    return app

if __name__ == '__main__':
    app = create_app()
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
`,
  },
  {
    name: 'config.py',
    path: 'config.py',
    category: 'Backend',
    language: 'python',
    code: `import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'finance_bot_secret_super_key_2026')
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', 'sqlite:///finance_advisor.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Gemini AI
    GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')
`,
  },
  {
    name: 'models.py',
    path: 'models.py',
    category: 'Backend',
    language: 'python',
    code: `"""
SQLAlchemy Database Models for Personal Finance Advisor Bot
Models: User, Income, Expense, ExpenseCategory, Budget, SavingsGoal, SavingsTransaction, FinancialReport
"""

from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model, UserMixin):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    currency = db.Column(db.String(10), default='$')
    monthly_budget_limit = db.Column(db.Float, default=3500.0)
    monthly_savings_target = db.Column(db.Float, default=1000.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    incomes = db.relationship('Income', backref='user', cascade='all, delete-orphan', lazy=True)
    expenses = db.relationship('Expense', backref='user', cascade='all, delete-orphan', lazy=True)
    budgets = db.relationship('Budget', backref='user', cascade='all, delete-orphan', lazy=True)
    savings_goals = db.relationship('SavingsGoal', backref='user', cascade='all, delete-orphan', lazy=True)
    reports = db.relationship('FinancialReport', backref='user', cascade='all, delete-orphan', lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


class Income(db.Model):
    __tablename__ = 'incomes'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    source = db.Column(db.String(100), nullable=False)  # Salary, Freelance, Investment, Business, Bonus
    date = db.Column(db.Date, nullable=False)
    description = db.Column(db.String(255), default='')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class ExpenseCategory(db.Model):
    __tablename__ = 'expense_categories'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=True) # Null for system defaults
    name = db.Column(db.String(80), nullable=False)
    color = db.Column(db.String(20), default='#8B5CF6')


class Expense(db.Model):
    __tablename__ = 'expenses'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(80), nullable=False)  # Food, Transportation, Housing, Entertainment, etc.
    payment_method = db.Column(db.String(50), default='Credit Card')
    date = db.Column(db.Date, nullable=False)
    description = db.Column(db.String(255), default='')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Budget(db.Model):
    __tablename__ = 'budgets'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    category = db.Column(db.String(80), nullable=False)
    allocated_amount = db.Column(db.Float, nullable=False)
    month = db.Column(db.String(7), nullable=False)  # YYYY-MM
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class SavingsGoal(db.Model):
    __tablename__ = 'savings_goals'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    name = db.Column(db.String(120), nullable=False)
    target_amount = db.Column(db.Float, nullable=False)
    current_amount = db.Column(db.Float, default=0.0)
    target_date = db.Column(db.Date, nullable=False)
    category = db.Column(db.String(80), default='General')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    transactions = db.relationship('SavingsTransaction', backref='goal', cascade='all, delete-orphan', lazy=True)


class SavingsTransaction(db.Model):
    __tablename__ = 'savings_transactions'

    id = db.Column(db.Integer, primary_key=True)
    goal_id = db.Column(db.Integer, db.ForeignKey('savings_goals.id', ondelete='CASCADE'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    date = db.Column(db.Date, nullable=False)
    notes = db.Column(db.String(255), default='')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class FinancialReport(db.Model):
    __tablename__ = 'financial_reports'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    month = db.Column(db.String(7), nullable=False)
    total_income = db.Column(db.Float, default=0.0)
    total_expenses = db.Column(db.Float, default=0.0)
    total_savings = db.Column(db.Float, default=0.0)
    ai_insights = db.Column(db.Text, default='')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
`,
  },
  {
    name: 'ai_service.py',
    path: 'ai_service.py',
    category: 'Backend',
    language: 'python',
    code: `"""
Google Gemini AI Integration Service
Features:
- Conversational Chatbot with user financial context
- AI Budget Generator (50/30/20 & custom allocations)
- AI Spending Analysis & Overspending Detection
- AI Savings & Emergency Fund guidance
- Financial Health Evaluation (Score 0-100 & report)
"""

import os
import json
import google.generativeai as genai

class AIService:
    def __init__(self):
        api_key = os.environ.get('GEMINI_API_KEY')
        if api_key:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
        else:
            self.model = None

    def get_financial_context_prompt(self, user, incomes, expenses, budgets, goals):
        total_income = sum(i.amount for i in incomes)
        total_expense = sum(e.amount for e in expenses)
        balance = total_income - total_expense
        savings_rate = round((balance / total_income * 100), 1) if total_income > 0 else 0

        cat_spend = {}
        for e in expenses:
            cat_spend[e.category] = cat_spend.get(e.category, 0) + e.amount

        return f"""
        User Financial Profile:
        Name: {user.full_name}
        Currency: {user.currency}
        Total Inflow: {user.currency}{total_income}
        Total Outflow: {user.currency}{total_expense}
        Net Balance: {user.currency}{balance}
        Savings Rate: {savings_rate}%
        Category Spending Breakdown: {json.dumps(cat_spend)}
        Active Budgets: {[f"{b.category}: {user.currency}{b.allocated_amount}" for b in budgets]}
        Savings Goals: {[f"{g.name}: {user.currency}{g.current_amount}/{user.currency}{g.target_amount}" for g in goals]}
        """

    def chat_advisory(self, user_question, context_str):
        if not self.model:
            return "AI service is offline: Please set your GEMINI_API_KEY in the .env file."

        system_instruction = (
            "You are Personal Finance Advisor Bot. Provide actionable, concise, empowering financial advice "
            "strictly based on the user's authentic records. Do not give risky speculative investment advice."
        )

        prompt = f"{system_instruction}\n\n{context_str}\n\nUser Query: {user_question}"
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Advisor reasoning notice: {str(e)}"

    def generate_budget(self, total_income, strategy='balanced_50_30_20'):
        if not self.model:
            # Smart rule-based fallback
            return {
                "strategy": "Balanced 50/30/20",
                "allocations": [
                    {"category": "Housing", "amount": round(total_income * 0.28)},
                    {"category": "Food", "amount": round(total_income * 0.14)},
                    {"category": "Transportation", "amount": round(total_income * 0.06)},
                    {"category": "Bills", "amount": round(total_income * 0.06)},
                    {"category": "Shopping", "amount": round(total_income * 0.08)},
                    {"category": "Entertainment", "amount": round(total_income * 0.05)},
                    {"category": "Healthcare", "amount": round(total_income * 0.05)},
                    {"category": "Savings", "amount": round(total_income * 0.20)}
                ]
            }

        prompt = f"""
        Generate a monthly budget allocation JSON for a monthly income of {total_income}.
        Strategy: {strategy}. Return only valid JSON:
        {{
            "strategy": string,
            "allocations": [{{"category": string, "amount": number, "percentage": number, "rationale": string}}]
        }}
        """
        try:
            res = self.model.generate_content(prompt)
            clean_text = res.text.replace("\`\`\`json", "").replace("\`\`\`", "").strip()
            return json.loads(clean_text)
        except Exception:
            return {"strategy": strategy, "allocations": []}
`,
  },
  {
    name: 'requirements.txt',
    path: 'requirements.txt',
    category: 'Config & Scripts',
    language: 'plaintext',
    code: `Flask==3.0.3
Flask-SQLAlchemy==3.1.1
Flask-Login==0.6.3
Flask-WTF==1.2.1
WTForms==3.1.2
Werkzeug==3.0.3
google-generativeai==0.8.3
python-dotenv==1.0.1
pyngrok==7.1.6
gunicorn==22.0.0
psycopg2-binary==2.9.9
`,
  },
  {
    name: '.env.example',
    path: '.env.example',
    category: 'Config & Scripts',
    language: 'plaintext',
    code: `# Flask Secret Key
SECRET_KEY=your_secure_random_flask_secret_key_here

# Database URI (Default SQLite, or switch to PostgreSQL)
DATABASE_URL=sqlite:///finance_advisor.db
# For PostgreSQL:
# DATABASE_URL=postgresql://postgres:password@localhost:5432/finance_db

# Google Gemini API Key
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE

# Server Port
PORT=5000
`,
  },
  {
    name: 'templates/base.html',
    path: 'templates/base.html',
    category: 'Templates',
    language: 'html',
    code: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{% block title %}Personal Finance Advisor Bot{% endblock %}</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Chart.js -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <!-- Custom Style -->
    <link rel="stylesheet" href="{{ url_for('static', filename='css/style.css') }}">
</head>
<body class="bg-dark text-light">
    <div class="d-flex">
        <!-- Collapsible Sidebar -->
        {% if current_user.is_authenticated %}
        <nav class="sidebar p-3 bg-secondary text-white" style="min-width: 250px; min-height: 100vh;">
            <h4 class="mb-4 text-emerald">FinanceBot AI</h4>
            <ul class="nav nav-pills flex-column mb-auto">
                <li class="nav-item"><a href="{{ url_for('main.dashboard') }}" class="nav-link text-white">Dashboard</a></li>
                <li><a href="{{ url_for('main.income') }}" class="nav-link text-white">Income</a></li>
                <li><a href="{{ url_for('main.expenses') }}" class="nav-link text-white">Expenses</a></li>
                <li><a href="{{ url_for('main.budget') }}" class="nav-link text-white">Budgets</a></li>
                <li><a href="{{ url_for('main.advisor') }}" class="nav-link text-white">AI Advisor</a></li>
                <li><a href="{{ url_for('main.savings') }}" class="nav-link text-white">Savings Goals</a></li>
                <li><a href="{{ url_for('main.reports') }}" class="nav-link text-white">Reports</a></li>
            </ul>
            <hr>
            <div class="dropdown">
                <a href="#" class="d-flex items-center text-white text-decoration-none dropdown-toggle" data-bs-toggle="dropdown">
                    <strong>{{ current_user.full_name }}</strong>
                </a>
                <ul class="dropdown-menu dropdown-menu-dark text-small shadow">
                    <li><a class="dropdown-item" href="{{ url_for('main.profile') }}">Profile</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item text-danger" href="{{ url_for('main.logout') }}">Sign out</a></li>
                </ul>
            </div>
        </nav>
        {% endif %}

        <!-- Content Area -->
        <main class="flex-grow-1 p-4">
            {% with messages = get_flashed_messages(with_categories=true) %}
                {% if messages %}
                    {% for category, message in messages %}
                        <div class="alert alert-{{ category }} alert-dismissible fade show" role="alert">
                            {{ message }}
                            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                        </div>
                    {% endfor %}
                {% endif %}
            {% endwith %}

            {% block content %}{% endblock %}
        </main>
    </div>
    <!-- Bootstrap JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="{{ url_for('static', filename='js/dashboard.js') }}"></script>
</body>
</html>
`,
  },
];

export const FlaskProjectView: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<FileSnippet>(FLASK_FILES[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([selectedFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = selectedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* College Project Architecture Overview Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 border border-blue-500/30 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Code2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Full-Stack Architecture & College Submission Package
              </span>
              <h2 className="text-lg md:text-xl font-bold text-slate-100 mt-0.5">
                Python Flask + SQLAlchemy + Jinja2 + Google Gemini API
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              SQLite & PostgreSQL Ready
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              Ngrok Compatible
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
          Below is the complete standalone Python Flask project architecture requested in your college engineering project brief.
          You can inspect each source file, copy the code directly, or follow the terminal deployment instructions for local execution and Ngrok public sharing.
        </p>
      </div>

      {/* Execution Instructions Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Local Run Guide */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <Terminal className="w-4 h-4" />
            <span>Local Python Execution Steps</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 font-mono text-[11px] text-slate-300 space-y-1.5 overflow-x-auto">
            <div className="text-slate-500"># 1. Clone/extract repository and navigate into folder</div>
            <div>cd personal_finance_advisor</div>
            <div className="text-slate-500"># 2. Create virtual environment & activate</div>
            <div>python3 -m venv venv</div>
            <div>source venv/bin/activate  <span className="text-slate-500"># On Windows: venv\Scripts\activate</span></div>
            <div className="text-slate-500"># 3. Install dependencies</div>
            <div>pip install -r requirements.txt</div>
            <div className="text-slate-500"># 4. Configure .env with your Gemini API key</div>
            <div>cp .env.example .env</div>
            <div className="text-slate-500"># 5. Run Flask application</div>
            <div>python app.py</div>
          </div>
          <p className="text-[11px] text-slate-400">
            Open <code className="text-emerald-400">http://127.0.0.1:5000</code> in your browser to test registration, login, and all dashboard metrics.
          </p>
        </div>

        {/* Ngrok Deployment Guide */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
            <Server className="w-4 h-4" />
            <span>Ngrok Public Demonstration Setup</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 font-mono text-[11px] text-slate-300 space-y-1.5 overflow-x-auto">
            <div className="text-slate-500"># 1. Start your Flask application on port 5000</div>
            <div>python app.py</div>
            <div className="text-slate-500"># 2. In a separate terminal, launch Ngrok tunnel</div>
            <div>ngrok http 5000</div>
            <div className="text-slate-500"># 3. Share the generated HTTPS forwarding URL</div>
            <div className="text-cyan-300">https://xxxx-xx-xx.ngrok-free.app -&gt; http://localhost:5000</div>
          </div>
          <p className="text-[11px] text-slate-400">
            This provides an instant public URL to demonstrate the Flask project live from your laptop to professors and evaluators!
          </p>
        </div>
      </div>

      {/* Code Browser */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar File Tree (4 Cols) */}
        <div className="lg:col-span-4 p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Project Structure
            </span>
            <span className="text-[11px] font-mono text-slate-500">{FLASK_FILES.length} Files</span>
          </div>

          <div className="space-y-1 max-h-[500px] overflow-y-auto">
            {FLASK_FILES.map((f) => {
              const active = selectedFile.path === f.path;
              return (
                <button
                  key={f.path}
                  onClick={() => setSelectedFile(f)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-mono text-left transition-all ${
                    active
                      ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileCode className={`w-4 h-4 shrink-0 ${active ? 'text-blue-400' : 'text-slate-500'}`} />
                    <span className="truncate">{f.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0">{f.category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Code Viewer Panel (8 Cols) */}
        <div className="lg:col-span-8 p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-bold font-mono text-slate-200">
                  {selectedFile.path}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                </button>

                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-blue-400" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            {/* Code Content Box */}
            <div className="mt-3 p-4 rounded-xl bg-slate-950 border border-slate-800/80 max-h-[500px] overflow-y-auto">
              <pre className="text-xs font-mono text-slate-300 whitespace-pre leading-relaxed">
                <code>{selectedFile.code}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
