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
            return "AI service is offline: Please set your GEMINI_API_KEY in your .env file."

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
