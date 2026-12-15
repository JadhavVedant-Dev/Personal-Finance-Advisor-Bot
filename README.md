[README (2).md](https://github.com/user-attachments/files/36386798/README.2.md)
# Personal Finance Advisor Bot

An AI-powered personal finance management platform for tracking income and expenses, planning budgets, monitoring savings goals, evaluating financial health and chatting with a conversational advisor powered by **Google Gemini**.

> Capstone project for the online course **AI in BFSI** (Banking, Financial Services and Insurance).

---

## 1. Problem Statement

Many individuals do not know where their money goes, struggle to stick to budgets and save inconsistently. Professional financial advice is often costly or out of reach. This project gives users an accessible assistant that turns their own income and expense records into clear insights, budgets and personalized advice.

## 2. Relevance to BFSI

- Applies generative AI to **retail banking and personal finance management**.
- Shows how a customer's transaction data can drive budgeting, savings guidance and risk-aware advice, similar to digital-banking assistants.
- Grounds every AI response in the user's real records, and tells the user the advice is for educational and budgeting purposes, not regulated investment advice.

## 3. Key Features

- **Authentication:** user registration, login and editable profile (currency, monthly budget limit, monthly savings target)
- **Income management:** add, edit and delete income entries by source
- **Expense management:** add, edit and delete expenses with categories, payment method and custom categories
- **Budget planner:** monthly category budgets with spent-versus-allocated tracking and overspending status (Healthy, Warning, Exceeded)
- **Savings goals:** create goals, contribute toward them and track progress against target dates
- **AI Financial Advisor (Gemini):**
  - conversational chat grounded in the user's data
  - AI budget generator
  - spending analysis
  - savings recommendations
  - financial health evaluation
- **Offline fallback:** if no API key is set or Gemini times out, a built-in heuristic advisor still returns a data-driven summary
- **Dashboard and reports:** income vs. expense timeline, category breakdown, monthly report with CSV export and print
- **Demo data:** a sample user and a "reset demo" option for quick testing

## 4. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, TypeScript (`server.ts`) |
| AI | Google Gemini via the `@google/genai` SDK |
| Data storage | JSON file (`data/finance_db.json`) |
| Alternative backend | Python Flask, Flask-SQLAlchemy, Flask-Login, Flask-WTF, SQLite/PostgreSQL (`python_flask_project/`) |

## 5. System Architecture

```mermaid
flowchart TD
    subgraph Client["Client (React + Vite + Tailwind)"]
        UI["Dashboard, Income, Expenses, Budget, Savings, AI Advisor, Reports"]
        API["services/api.ts"]
    end

    subgraph Server["Express Server (server.ts)"]
        Auth["/api/auth"]
        Fin["/api/finance"]
        Adv["/api/advisor"]
        Ctx["Financial context builder"]
    end

    subgraph AI["AI Layer"]
        Gemini["Google Gemini (@google/genai)"]
        Heur["Heuristic fallback advisor"]
    end

    DB[("data/finance_db.json")]

    UI --> API -->|HTTP / JSON| Server
    Auth --> DB
    Fin --> DB
    Adv --> Ctx --> DB
    Adv -->|API key set| Gemini
    Adv -->|No key or timeout| Heur
```

**Flow:** the user records income, expenses, budgets and goals. For AI features the server summarizes that user's data (totals, savings rate, category spending, budget status, goals) and sends it to Gemini with a financial-advisor system prompt. If Gemini is unavailable, the heuristic advisor answers from the same summary.

## 6. Data Model

| Entity | Main fields |
|---|---|
| User | id, name, email, currency, monthlySavingsTarget, monthlyBudgetLimit |
| Income | amount, source, date, description |
| Expense | amount, category, paymentMethod, date, description |
| Budget | category, allocatedAmount, month (YYYY-MM) |
| SavingsGoal | name, targetAmount, currentAmount, targetDate, category |
| SavingsContribution | goalId, amount, date, note |
| CustomCategory | name, color |

The Flask version defines equivalent SQLAlchemy models, plus a `FinancialReport` table for saved monthly summaries.

## 7. API Endpoints (Express server)

| Group | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile` |
| Data | `GET /api/finance/data`, `POST /api/finance/reset-demo` |
| Income | `POST /api/finance/income`, `PUT` / `DELETE /api/finance/income/:id` |
| Expenses | `POST /api/finance/expense`, `PUT` / `DELETE /api/finance/expense/:id`, `POST /api/finance/categories` |
| Budgets | `POST /api/finance/budget`, `PUT` / `DELETE /api/finance/budget/:id`, `POST /api/finance/budget/batch-apply` |
| Savings | `POST /api/finance/savings`, `POST /api/finance/savings/:id/contribute`, `DELETE /api/finance/savings/:id` |
| AI Advisor | `POST /api/advisor/chat`, `/generate-budget`, `/analyze-spending`, `/savings-recommendations`, `/health-evaluation` |

## 8. Repository Structure

```
personal-finance-advisor-bot/
├── server.ts                 # Express server, REST API and Gemini integration
├── src/                      # React frontend
│   ├── App.tsx
│   ├── types.ts
│   ├── services/api.ts
│   └── components/           # Dashboard, Income, Expenses, Budget, Savings,
│                             # AIAdvisor, Reports, Auth and Profile views
├── data/finance_db.json      # JSON data store with demo data
├── python_flask_project/     # Flask + SQLAlchemy version of the backend
│   ├── app.py, config.py, models.py, routes.py, forms.py, ai_service.py
│   ├── templates/, static/
│   └── requirements.txt
├── package.json, vite.config.ts, tsconfig.json
└── .env.example
```

## 9. Setup and Installation

### Main application (Node.js + React)

**Prerequisites:** Node.js 18 or later and a Gemini API key from Google AI Studio.

```bash
# 1. Clone the repository
git clone https://github.com/JadhavVedant-Dev/Personal-Finance-Advisor-Bot.git
cd Personal-Finance-Advisor-Bot/personal-finance-advisor-bot

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# then edit .env.local and set GEMINI_API_KEY

# 4. Start the app
npm run dev
```

Open the address printed in the terminal. The app also runs without a Gemini key, using the heuristic advisor.

### Flask version (optional)

```bash
cd python_flask_project
python -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                # set SECRET_KEY and GEMINI_API_KEY
python app.py                       # runs on http://127.0.0.1:5000
```

## 10. Usage

1. Register, or use the demo account.
2. Add income and expenses.
3. Set monthly budgets and savings goals.
4. Open **AI Financial Advisor** to chat or generate a budget, spending analysis, savings plan and health evaluation.
5. Open **Financial Reports** to review a month and export it to CSV or print it.

*(Add screenshots of the dashboard and advisor here.)*

## 11. Limitations

- AI output is for educational and budgeting purposes and is not professional or regulated financial advice.
- Quality of advice depends on the completeness and accuracy of the data entered.
- Data is stored in a local JSON file, which suits a demo but not production use or many users.
- Authentication is simplified for demonstration (salted SHA-256 password hashing and a user-id request header). A production system would need proper session or token handling and stronger password hashing.
- The Flask version includes templates for login, register, dashboard and advisor only. The remaining Flask pages (income, expenses, budget, savings, profile) still need their templates.

## 12. Future Scope

- Real database for the Node backend and secure token-based authentication
- Bank statement or CSV import
- Recurring transactions and reminders
- Spending forecasts and anomaly detection

## 13. Author

**Vedant Jadhav**, [GitHub](https://github.com/JadhavVedant-Dev)

## 14. Mentor

- **Mentor:** Sai prathyusha Nagilla
- **Contact / feedback email:** prathyusha+mentor@thesmartbridge.com

## 15. Disclaimer

Created for educational purposes as a course capstone. It does not provide licensed financial advice.
