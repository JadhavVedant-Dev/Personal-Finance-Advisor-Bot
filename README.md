# Personal Finance Advisor Bot

An AI-powered personal finance advisor built with **Flask, Python, SQLAlchemy and Google Gemini**. It helps users manage income, track expenses, generate personalized budgets, analyze spending habits, monitor savings and receive intelligent financial recommendations through an interactive dashboard.

> Capstone project for the online course **AI in BFSI** (Banking, Financial Services and Insurance).

---

## 1. Problem Statement

Many individuals struggle to track where their money goes, build realistic budgets and save consistently. Professional financial advice is often costly or inaccessible. This project provides an accessible, AI-driven assistant that turns a user's income and expense data into clear insights and personalized recommendations.

## 2. Relevance to BFSI

- Applies generative AI to **retail banking / personal finance management**.
- Shows how financial data can be turned into budgets, savings insights and advice.
- Demonstrates a customer-facing advisory use case similar to digital banking assistants and robo-advisory tools.

## 3. Key Features

- Income and expense tracking
- Personalized budget generation
- Spending habit analysis
- Savings monitoring
- AI-generated financial recommendations (Google Gemini)
- Interactive dashboard

## 4. Technology Stack

| Layer | Technology |
|---|---|
| Language | Python |
| Web framework | Flask |
| Database / ORM | SQLAlchemy |
| AI model | Google Gemini API |
| Frontend | Flask templates / interactive dashboard |

## 5. System Architecture

1. The user enters income and expense data through the web interface.
2. Flask routes validate the input and store it using SQLAlchemy.
3. The application summarizes the user's financial data (totals, categories, savings).
4. The summary is sent to the Google Gemini API, which returns personalized advice.
5. Results are shown on the dashboard.

*(Add an architecture diagram here if you have one.)*

## 6. Repository Structure

```
Personal-Finance-Advisor-Bot/
├── personal-finance-advisor-bot/   # Application source code
├── 01_Project_Report_Personal_Finance_Advisor_Bot.pdf
├── 02_README_Project_Guide_Personal_Finance_Advisor_Bot.pdf
├── 03_requirements_txt_Guide_Personal_Finance_Advisor_Bot.pdf
├── 04_Sample_Dataset_Personal_Finance_Advisor_Bot.pdf
└── README.md
```

## 7. Documentation

| Document | Description |
|---|---|
| [Project Report](01_Project_Report_Personal_Finance_Advisor_Bot.pdf) | Full project report |
| [Project Guide](02_README_Project_Guide_Personal_Finance_Advisor_Bot.pdf) | Project guide / README |
| [Requirements Guide](03_requirements_txt_Guide_Personal_Finance_Advisor_Bot.pdf) | Dependencies explained |
| [Sample Dataset](04_Sample_Dataset_Personal_Finance_Advisor_Bot.pdf) | Sample data used for testing |

## 8. Setup and Installation

> **Verify these steps against your code before submitting** (file names, environment variable name, run command).

```bash
# 1. Clone the repository
git clone https://github.com/JadhavVedant-Dev/Personal-Finance-Advisor-Bot.git
cd Personal-Finance-Advisor-Bot/personal-finance-advisor-bot

# 2. Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Set your Gemini API key
export GEMINI_API_KEY="your_api_key_here"   # Windows: set GEMINI_API_KEY=your_api_key_here

# 5. Run the application
python app.py
```

Then open `http://127.0.0.1:5000` in your browser.

## 9. Usage

1. Open the dashboard and add your income.
2. Log expenses by category.
3. View the budget, spending analysis and savings summary.
4. Read the AI-generated recommendations.

*(Add screenshots of the dashboard here.)*

## 10. Limitations

- Recommendations are AI-generated and are **not professional financial advice**.
- Output quality depends on the accuracy and completeness of the data entered.
- Requires an active Google Gemini API key and internet access.

## 11. Future Scope

- Bank statement / CSV import
- Goal-based savings planning
- Charts and trend forecasting
- User authentication and multi-user support

## 12. Author

**Vedant Jadhav**
GitHub: [JadhavVedant-Dev](https://github.com/JadhavVedant-Dev)

## 13. Disclaimer

This project was created for educational purposes as part of a course capstone. It does not provide licensed financial advice.
