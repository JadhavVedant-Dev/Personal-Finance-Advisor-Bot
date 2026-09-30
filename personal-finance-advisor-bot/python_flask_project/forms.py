from flask_wtf import FlaskForm
from wtforms import StringField, PasswordField, SubmitField, FloatField, DateField, SelectField, TextAreaField
from wtforms.validators import DataRequired, Email, EqualTo, Length, NumberRange

class RegistrationForm(FlaskForm):
    full_name = StringField('Full Name', validators=[DataRequired(), Length(min=2, max=100)])
    email = StringField('Email', validators=[DataRequired(), Email()])
    password = PasswordField('Password', validators=[DataRequired(), Length(min=6)])
    confirm_password = PasswordField('Confirm Password', validators=[DataRequired(), EqualTo('password')])
    submit = SubmitField('Register')

class LoginForm(FlaskForm):
    email = StringField('Email', validators=[DataRequired(), Email()])
    password = PasswordField('Password', validators=[DataRequired()])
    submit = SubmitField('Login')

class IncomeForm(FlaskForm):
    amount = FloatField('Amount', validators=[DataRequired(), NumberRange(min=0.01)])
    source = SelectField('Source', choices=[
        ('Salary', 'Salary'),
        ('Freelance', 'Freelance'),
        ('Investments', 'Investments'),
        ('Business', 'Business'),
        ('Bonus', 'Bonus'),
        ('Other', 'Other')
    ], validators=[DataRequired()])
    date = DateField('Date', format='%Y-%m-%d', validators=[DataRequired()])
    description = TextAreaField('Description')
    submit = SubmitField('Save Income')

class ExpenseForm(FlaskForm):
    amount = FloatField('Amount', validators=[DataRequired(), NumberRange(min=0.01)])
    category = SelectField('Category', choices=[
        ('Food', 'Food'),
        ('Transportation', 'Transportation'),
        ('Housing', 'Housing'),
        ('Bills', 'Bills'),
        ('Shopping', 'Shopping'),
        ('Healthcare', 'Healthcare'),
        ('Entertainment', 'Entertainment'),
        ('Education', 'Education'),
        ('Travel', 'Travel'),
        ('Other', 'Other')
    ], validators=[DataRequired()])
    payment_method = SelectField('Payment Method', choices=[
        ('Credit Card', 'Credit Card'),
        ('Debit Card', 'Debit Card'),
        ('Bank Transfer', 'Bank Transfer'),
        ('Cash', 'Cash'),
        ('UPI', 'UPI')
    ], validators=[DataRequired()])
    date = DateField('Date', format='%Y-%m-%d', validators=[DataRequired()])
    description = TextAreaField('Description')
    submit = SubmitField('Log Expense')

class BudgetForm(FlaskForm):
    category = StringField('Category', validators=[DataRequired()])
    allocated_amount = FloatField('Allocated Amount', validators=[DataRequired(), NumberRange(min=0.0)])
    month = StringField('Month (YYYY-MM)', validators=[DataRequired(), Length(min=7, max=7)])
    submit = SubmitField('Set Budget')

class SavingsGoalForm(FlaskForm):
    name = StringField('Goal Name', validators=[DataRequired()])
    target_amount = FloatField('Target Amount', validators=[DataRequired(), NumberRange(min=1.0)])
    initial_amount = FloatField('Initial Amount', default=0.0)
    target_date = DateField('Target Date', format='%Y-%m-%d', validators=[DataRequired()])
    category = StringField('Category', default='General')
    submit = SubmitField('Create Goal')

class ProfileForm(FlaskForm):
    full_name = StringField('Full Name', validators=[DataRequired()])
    currency = SelectField('Currency Symbol', choices=[
        ('$', 'USD / Dollar ($)'),
        ('€', 'EUR / Euro (€)'),
        ('£', 'GBP / British Pound (£)'),
        ('₹', 'INR / Indian Rupee (₹)'),
        ('¥', 'JPY / Yen (¥)')
    ])
    monthly_budget_limit = FloatField('Monthly Budget Limit', validators=[NumberRange(min=0.0)])
    monthly_savings_target = FloatField('Monthly Savings Target', validators=[NumberRange(min=0.0)])
    submit = SubmitField('Update Profile')
