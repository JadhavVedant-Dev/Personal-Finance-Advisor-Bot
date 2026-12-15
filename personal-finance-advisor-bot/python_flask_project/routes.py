import csv
from io import StringIO
from datetime import datetime
from flask import Blueprint, render_template, redirect, url_for, flash, request, jsonify, make_response
from flask_login import login_user, logout_user, login_required, current_user
from models import db, User, Income, Expense, Budget, SavingsGoal, SavingsTransaction, FinancialReport
from forms import RegistrationForm, LoginForm, IncomeForm, ExpenseForm, BudgetForm, SavingsGoalForm, ProfileForm
from ai_service import AIService

main_bp = Blueprint('main', __name__)
ai_service = AIService()

# ----------------- AUTHENTICATION ROUTES -----------------
@main_bp.route('/')
def index():
    if current_user.is_authenticated:
        return redirect(url_for('main.dashboard'))
    return render_template('index.html')

@main_bp.route('/register', methods=['GET', 'POST'])
def register():
    if current_user.is_authenticated:
        return redirect(url_for('main.dashboard'))
    form = RegistrationForm()
    if form.validate_on_submit():
        existing_user = User.query.filter_by(email=form.email.data.lower()).first()
        if existing_user:
            flash('An account with this email already exists.', 'danger')
            return render_template('register.html', form=form)

        user = User(
            full_name=form.full_name.data.strip(),
            email=form.email.data.strip().lower()
        )
        user.set_password(form.password.data)
        db.session.add(user)
        db.session.commit()
        flash('Registration successful! You may now sign in.', 'success')
        return redirect(url_for('main.login'))
    return render_template('register.html', form=form)

@main_bp.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('main.dashboard'))
    form = LoginForm()
    if form.validate_on_submit():
        user = User.query.filter_by(email=form.email.data.lower()).first()
        if user and user.check_password(form.password.data):
            login_user(user)
            flash(f'Welcome back, {user.full_name}!', 'success')
            return redirect(url_for('main.dashboard'))
        else:
            flash('Invalid email or password.', 'danger')
    return render_template('login.html', form=form)

@main_bp.route('/logout')
@login_required
def logout():
    logout_user()
    flash('You have been logged out.', 'info')
    return redirect(url_for('main.login'))

# ----------------- MAIN DASHBOARD -----------------
@main_bp.route('/dashboard')
@login_required
def dashboard():
    selected_month = request.args.get('month', datetime.utcnow().strftime('%Y-%m'))
    
    # Query records associated strictly with current_user
    incomes = Income.query.filter_by(user_id=current_user.id).all()
    expenses = Expense.query.filter_by(user_id=current_user.id).all()
    budgets = Budget.query.filter_by(user_id=current_user.id).all()
    savings_goals = SavingsGoal.query.filter_by(user_id=current_user.id).all()

    # Calculations
    total_income = sum(i.amount for i in incomes)
    total_expenses = sum(e.amount for e in expenses)
    remaining_balance = total_income - total_expenses
    total_savings = sum(g.current_amount for g in savings_goals)
    monthly_budget = current_user.monthly_budget_limit or 3500.0
    savings_percentage = round((remaining_balance / total_income * 100), 1) if total_income > 0 else 0.0

    # Expense Category Breakdown
    cat_breakdown = {}
    for e in expenses:
        cat_breakdown[e.category] = cat_breakdown.get(e.category, 0) + e.amount

    return render_template(
        'dashboard.html',
        total_income=total_income,
        total_expenses=total_expenses,
        remaining_balance=remaining_balance,
        total_savings=total_savings,
        monthly_budget=monthly_budget,
        savings_percentage=savings_percentage,
        category_breakdown=cat_breakdown,
        recent_expenses=expenses[-5:],
        recent_incomes=incomes[-5:],
        selected_month=selected_month
    )

# ----------------- INCOME MANAGEMENT -----------------
@main_bp.route('/income', methods=['GET', 'POST'])
@login_required
def income():
    form = IncomeForm()
    if form.validate_on_submit():
        new_inc = Income(
            user_id=current_user.id,
            amount=form.amount.data,
            source=form.source.data,
            date=form.date.data,
            description=form.description.data or ''
        )
        db.session.add(new_inc)
        db.session.commit()
        flash('Income entry recorded successfully!', 'success')
        return redirect(url_for('main.income'))

    incomes = Income.query.filter_by(user_id=current_user.id).order_by(Income.date.desc()).all()
    return render_template('income.html', form=form, incomes=incomes)

@main_bp.route('/income/delete/<int:id>', methods=['POST'])
@login_required
def delete_income(id):
    inc = Income.query.filter_by(id=id, user_id=current_user.id).first_or_404()
    db.session.delete(inc)
    db.session.commit()
    flash('Income record deleted.', 'info')
    return redirect(url_for('main.income'))

# ----------------- EXPENSE MANAGEMENT -----------------
@main_bp.route('/expenses', methods=['GET', 'POST'])
@login_required
def expenses():
    form = ExpenseForm()
    if form.validate_on_submit():
        new_exp = Expense(
            user_id=current_user.id,
            amount=form.amount.data,
            category=form.category.data,
            payment_method=form.payment_method.data,
            date=form.date.data,
            description=form.description.data or ''
        )
        db.session.add(new_exp)
        db.session.commit()
        flash('Expense recorded.', 'success')
        return redirect(url_for('main.expenses'))

    expenses = Expense.query.filter_by(user_id=current_user.id).order_by(Expense.date.desc()).all()
    return render_template('expenses.html', form=form, expenses=expenses)

@main_bp.route('/expenses/delete/<int:id>', methods=['POST'])
@login_required
def delete_expense(id):
    exp = Expense.query.filter_by(id=id, user_id=current_user.id).first_or_404()
    db.session.delete(exp)
    db.session.commit()
    flash('Expense removed.', 'info')
    return redirect(url_for('main.expenses'))

# ----------------- BUDGET MANAGEMENT -----------------
@main_bp.route('/budget', methods=['GET', 'POST'])
@login_required
def budget():
    form = BudgetForm()
    current_month = datetime.utcnow().strftime('%Y-%m')
    if form.validate_on_submit():
        bgt = Budget(
            user_id=current_user.id,
            category=form.category.data,
            allocated_amount=form.allocated_amount.data,
            month=form.month.data
        )
        db.session.add(bgt)
        db.session.commit()
        flash('Budget allocated.', 'success')
        return redirect(url_for('main.budget'))

    budgets = Budget.query.filter_by(user_id=current_user.id).all()
    return render_template('budget.html', form=form, budgets=budgets, current_month=current_month)

# ----------------- SAVINGS GOALS -----------------
@main_bp.route('/savings', methods=['GET', 'POST'])
@login_required
def savings():
    form = SavingsGoalForm()
    if form.validate_on_submit():
        goal = SavingsGoal(
            user_id=current_user.id,
            name=form.name.data,
            target_amount=form.target_amount.data,
            current_amount=form.initial_amount.data,
            target_date=form.target_date.data,
            category=form.category.data
        )
        db.session.add(goal)
        db.session.commit()
        flash('Savings goal established.', 'success')
        return redirect(url_for('main.savings'))

    goals = SavingsGoal.query.filter_by(user_id=current_user.id).all()
    return render_template('savings.html', form=form, goals=goals)

# ----------------- AI ADVISOR -----------------
@main_bp.route('/advisor', methods=['GET', 'POST'])
@login_required
def advisor():
    incomes = Income.query.filter_by(user_id=current_user.id).all()
    expenses = Expense.query.filter_by(user_id=current_user.id).all()
    budgets = Budget.query.filter_by(user_id=current_user.id).all()
    goals = SavingsGoal.query.filter_by(user_id=current_user.id).all()

    ai_reply = None
    if request.method == 'POST':
        question = request.form.get('question')
        if question:
            ctx = ai_service.get_financial_context_prompt(current_user, incomes, expenses, budgets, goals)
            ai_reply = ai_service.chat_advisory(question, ctx)

    return render_template('advisor.html', ai_reply=ai_reply)

# ----------------- FINANCIAL REPORTS -----------------
@main_bp.route('/reports')
@login_required
def reports():
    incomes = Income.query.filter_by(user_id=current_user.id).all()
    expenses = Expense.query.filter_by(user_id=current_user.id).all()
    
    total_income = sum(i.amount for i in incomes)
    total_expenses = sum(e.amount for e in expenses)
    net_savings = total_income - total_expenses

    return render_template(
        'reports.html',
        total_income=total_income,
        total_expenses=total_expenses,
        net_savings=net_savings
    )

@main_bp.route('/reports/csv')
@login_required
def export_csv():
    si = StringIO()
    cw = csv.writer(si)
    cw.writerow(['Type', 'Category/Source', 'Amount', 'Date', 'Description'])

    incomes = Income.query.filter_by(user_id=current_user.id).all()
    for i in incomes:
        cw.writerow(['Income', i.source, i.amount, i.date, i.description])

    expenses = Expense.query.filter_by(user_id=current_user.id).all()
    for e in expenses:
        cw.writerow(['Expense', e.category, -e.amount, e.date, e.description])

    output = make_response(si.getvalue())
    output.headers["Content-Disposition"] = "attachment; filename=financial_report.csv"
    output.headers["Content-type"] = "text/csv"
    return output

# ----------------- USER PROFILE -----------------
@main_bp.route('/profile', methods=['GET', 'POST'])
@login_required
def profile():
    form = ProfileForm(obj=current_user)
    if form.validate_on_submit():
        current_user.full_name = form.full_name.data
        current_user.currency = form.currency.data
        current_user.monthly_budget_limit = form.monthly_budget_limit.data
        current_user.monthly_savings_target = form.monthly_savings_target.data
        db.session.commit()
        flash('Profile settings updated.', 'success')
        return redirect(url_for('main.profile'))
    return render_template('profile.html', form=form)
