-- ============================================================================
-- IK MART RECOVERY MISSION — COMPLETE POSTGRESQL / SUPABASE SCHEMA & RLS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE user_role AS ENUM ('OWNER', 'MANAGER', 'STAFF', 'ACCOUNTANT');
CREATE TYPE approval_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE payment_mode AS ENUM ('CASH', 'BANK', 'UPI');
CREATE TYPE txn_direction AS ENUM ('INFLOW', 'OUTFLOW');

CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    role user_role NOT NULL DEFAULT 'STAFF',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID UNIQUE REFERENCES profiles(id) ON DELETE SET NULL,
    employee_code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    designation TEXT NOT NULL,
    base_salary NUMERIC(12,2) NOT NULL DEFAULT 0,
    monthly_sales_target NUMERIC(12,2) NOT NULL DEFAULT 0,
    target_bonus NUMERIC(12,2) NOT NULL DEFAULT 0,
    upsell_bonus_per_item NUMERIC(12,2) NOT NULL DEFAULT 50,
    joined_date DATE NOT NULL DEFAULT CURRENT_DATE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL DEFAULT CURRENT_DATE,
    check_in TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    check_out TIMESTAMPTZ,
    is_late BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'PRESENT',
    UNIQUE (employee_id, attendance_date)
);

CREATE TABLE financial_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_code payment_mode UNIQUE NOT NULL,
    account_name TEXT NOT NULL,
    opening_balance NUMERIC(14,2) NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO financial_accounts (account_code, account_name, opening_balance) VALUES
('CASH', 'Main Counter Safe', 0),
('BANK', 'Primary Current Bank A/C', 0),
('UPI', 'PhonePe / UPI Merchant Settlement', 0);

CREATE TABLE financial_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    txn_date DATE NOT NULL DEFAULT CURRENT_DATE,
    account_code payment_mode NOT NULL REFERENCES financial_accounts(account_code),
    direction txn_direction NOT NULL,
    category TEXT NOT NULL,
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    reference_number TEXT UNIQUE NOT NULL,
    description TEXT,
    is_reversal BOOLEAN NOT NULL DEFAULT FALSE,
    reversed_txn_id UUID REFERENCES financial_transactions(id),
    status approval_status NOT NULL DEFAULT 'PENDING',
    created_by UUID NOT NULL REFERENCES profiles(id),
    approved_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fin_txn_date_account ON financial_transactions(txn_date, account_code);

CREATE TABLE daily_sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sales_date DATE NOT NULL,
    staff_id UUID NOT NULL REFERENCES profiles(id),
    opening_cash NUMERIC(14,2) NOT NULL DEFAULT 0,
    cash_sales NUMERIC(14,2) NOT NULL DEFAULT 0,
    upi_sales NUMERIC(14,2) NOT NULL DEFAULT 0,
    bank_sales NUMERIC(14,2) NOT NULL DEFAULT 0,
    credit_sales NUMERIC(14,2) NOT NULL DEFAULT 0,
    refunds NUMERIC(14,2) NOT NULL DEFAULT 0,
    cogs_amount NUMERIC(14,2) DEFAULT 0,
    actual_closing_cash NUMERIC(14,2) NOT NULL DEFAULT 0,
    total_customers INT NOT NULL DEFAULT 0,
    total_visitors INT NOT NULL DEFAULT 0,
    number_of_purchases INT NOT NULL DEFAULT 0,
    upsell_items INT NOT NULL DEFAULT 0,
    remarks TEXT,
    status approval_status NOT NULL DEFAULT 'PENDING',
    approved_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (sales_date, staff_id)
);

CREATE TABLE daily_cash_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_date DATE UNIQUE NOT NULL,
    expected_closing_cash NUMERIC(14,2) NOT NULL,
    actual_closing_cash NUMERIC(14,2) NOT NULL,
    variance_amount NUMERIC(14,2) GENERATED ALWAYS AS (actual_closing_cash - expected_closing_cash) STORED,
    reconciled_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    category TEXT NOT NULL,
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    payment_method payment_mode NOT NULL,
    is_personal_withdrawal BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT NOT NULL,
    receipt_url TEXT,
    status approval_status NOT NULL DEFAULT 'PENDING',
    submitted_by UUID NOT NULL REFERENCES profiles(id),
    approved_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE loans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lender_name TEXT NOT NULL,
    loan_category TEXT NOT NULL,
    original_amount NUMERIC(14,2) NOT NULL,
    outstanding_principal NUMERIC(14,2) NOT NULL,
    interest_rate NUMERIC(5,2) NOT NULL,
    total_installments INT NOT NULL,
    paid_installments INT NOT NULL DEFAULT 0,
    emi_amount NUMERIC(14,2) NOT NULL,
    next_due_date DATE NOT NULL,
    late_fees NUMERIC(12,2) NOT NULL DEFAULT 0,
    penalties NUMERIC(12,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE loan_installments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    loan_id UUID NOT NULL REFERENCES loans(id) ON DELETE CASCADE,
    installment_number INT NOT NULL,
    due_date DATE NOT NULL,
    emi_amount NUMERIC(14,2) NOT NULL,
    principal_component NUMERIC(14,2) NOT NULL,
    interest_component NUMERIC(14,2) NOT NULL,
    is_paid BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE (loan_id, installment_number)
);

CREATE TABLE loan_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    loan_id UUID NOT NULL REFERENCES loans(id) ON DELETE RESTRICT,
    installment_id UUID REFERENCES loan_installments(id),
    payment_date DATE NOT NULL,
    total_paid NUMERIC(14,2) NOT NULL,
    principal_paid NUMERIC(14,2) NOT NULL,
    interest_paid NUMERIC(14,2) NOT NULL,
    payment_mode payment_mode NOT NULL,
    confirmation_reference TEXT UNIQUE NOT NULL,
    recorded_by UUID NOT NULL REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    supplier_name TEXT NOT NULL,
    contact_phone TEXT,
    gstin TEXT,
    opening_outstanding NUMERIC(14,2) NOT NULL DEFAULT 0,
    due_date DATE
);

CREATE TABLE supplier_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
    txn_date DATE NOT NULL DEFAULT CURRENT_DATE,
    txn_type TEXT NOT NULL CHECK (txn_type IN ('PURCHASE', 'PAYMENT', 'RETURN')),
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    reference_number TEXT NOT NULL,
    notes TEXT,
    created_by UUID NOT NULL REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    next_follow_up_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE customer_credit_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    txn_date DATE NOT NULL DEFAULT CURRENT_DATE,
    txn_type TEXT NOT NULL CHECK (txn_type IN ('CREDIT', 'RECOVERY')),
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    payment_mode payment_mode,
    notes TEXT,
    created_by UUID NOT NULL REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sales_targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_month DATE NOT NULL,
    employee_id UUID REFERENCES employees(id),
    target_amount NUMERIC(14,2) NOT NULL
);

CREATE TABLE approvals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    status approval_status NOT NULL,
    reviewed_by UUID NOT NULL REFERENCES profiles(id),
    remarks TEXT,
    reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    storage_path TEXT NOT NULL,
    uploaded_by UUID NOT NULL REFERENCES profiles(id),
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE business_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    daily_sales_target NUMERIC(14,2) NOT NULL DEFAULT 65000,
    monthly_debt_reduction_target NUMERIC(14,2) NOT NULL DEFAULT 185000,
    weekly_savings_target NUMERIC(14,2) NOT NULL DEFAULT 45000,
    monthly_expense_cap NUMERIC(14,2) NOT NULL DEFAULT 240000,
    monthly_emi_target NUMERIC(14,2) NOT NULL DEFAULT 112500
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id UUID REFERENCES profiles(id),
    action TEXT NOT NULL,
    entity_table TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_cash_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE loan_installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE loan_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION current_user_role()
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE POLICY "profiles_read_policy" ON profiles FOR SELECT USING (id = auth.uid() OR current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT'));
CREATE POLICY "daily_sales_select_policy" ON daily_sales FOR SELECT USING (current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT') OR staff_id = auth.uid());
CREATE POLICY "daily_sales_insert_policy" ON daily_sales FOR INSERT WITH CHECK (staff_id = auth.uid() OR current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT'));
CREATE POLICY "expenses_select_policy" ON expenses FOR SELECT USING (current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT') OR submitted_by = auth.uid());
CREATE POLICY "expenses_insert_policy" ON expenses FOR INSERT WITH CHECK (submitted_by = auth.uid() OR current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT'));
CREATE POLICY "loans_restricted_access" ON loans FOR ALL USING (current_user_role() IN ('OWNER', 'ACCOUNTANT'));
CREATE POLICY "ledger_restricted_access" ON financial_transactions FOR ALL USING (current_user_role() IN ('OWNER', 'ACCOUNTANT'));
CREATE POLICY "audit_logs_read_policy" ON audit_logs FOR SELECT USING (current_user_role() IN ('OWNER', 'ACCOUNTANT'));
CREATE POLICY "audit_logs_insert_policy" ON audit_logs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "employees_read_policy" ON employees FOR SELECT USING (profile_id = auth.uid() OR current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT'));
CREATE POLICY "employees_admin_policy" ON employees FOR ALL USING (current_user_role() = 'OWNER');
CREATE POLICY "attendance_select_policy" ON attendance FOR SELECT USING (current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT') OR employee_id IN (SELECT id FROM employees WHERE profile_id = auth.uid()));
CREATE POLICY "attendance_insert_policy" ON attendance FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "accounts_read_policy" ON financial_accounts FOR SELECT USING (current_user_role() IN ('OWNER', 'ACCOUNTANT'));
CREATE POLICY "accounts_owner_update" ON financial_accounts FOR UPDATE USING (current_user_role() = 'OWNER');
CREATE POLICY "settings_read_policy" ON business_settings FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "settings_owner_update" ON business_settings FOR UPDATE USING (current_user_role() = 'OWNER');
CREATE POLICY "suppliers_ops_policy" ON suppliers FOR ALL USING (current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT'));
CREATE POLICY "supplier_txns_ops_policy" ON supplier_transactions FOR ALL USING (current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT'));
CREATE POLICY "customers_ops_policy" ON customers FOR ALL USING (current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT'));
CREATE POLICY "customer_txns_ops_policy" ON customer_credit_transactions FOR ALL USING (current_user_role() IN ('OWNER', 'MANAGER', 'ACCOUNTANT'));