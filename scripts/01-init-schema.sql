-- SAKU: Production-Ready Financial System for UMKM
-- Database Schema Initialization

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. Users Table (Links to Supabase Auth)
-- =============================================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  business_name TEXT,
  business_type TEXT,
  phone TEXT,
  location TEXT,
  monthly_revenue DECIMAL(15, 2) DEFAULT 0,
  
  -- Profile settings
  currency TEXT DEFAULT 'IDR',
  language TEXT DEFAULT 'id',
  theme TEXT DEFAULT 'light',
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE,
  
  -- Soft delete
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own data" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own data" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own data" ON users FOR INSERT WITH CHECK (auth.uid() = id);

-- =============================================================================
-- 2. Subscriptions Table (Membership & Payment)
-- =============================================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Plan details
  plan_type TEXT NOT NULL DEFAULT 'free', -- 'free', 'premium', 'pro'
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'canceled', 'expired', 'past_due'
  
  -- Dates
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  current_period_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  current_period_end TIMESTAMP WITH TIME ZONE,
  canceled_at TIMESTAMP WITH TIME ZONE,
  
  -- Payment info
  payment_method TEXT, -- 'manual', 'stripe', 'transfer_bank'
  last_payment_date TIMESTAMP WITH TIME ZONE,
  next_payment_date TIMESTAMP WITH TIME ZONE,
  
  -- Billing cycle
  billing_cycle TEXT DEFAULT 'monthly', -- 'monthly', 'quarterly', 'yearly'
  auto_renew BOOLEAN DEFAULT TRUE,
  
  -- Metadata
  payment_status TEXT DEFAULT 'unpaid', -- 'paid', 'unpaid', 'overdue'
  notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(user_id, status) WHERE status = 'active'
);

-- Enable RLS on subscriptions
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own subscriptions" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own subscriptions" ON subscriptions FOR UPDATE USING (auth.uid() = user_id);

-- =============================================================================
-- 3. Categories Table (Transaction Categories)
-- =============================================================================
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Category info
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- 'income' or 'expense'
  icon TEXT, -- emoji or icon name
  color TEXT DEFAULT '#6366f1', -- hex color
  description TEXT,
  
  -- Settings
  is_default BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(user_id, name, type)
);

-- Enable RLS on categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own categories" ON categories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own categories" ON categories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own categories" ON categories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own categories" ON categories FOR DELETE USING (auth.uid() = user_id);

-- =============================================================================
-- 4. Transactions Table (Income & Expenses)
-- =============================================================================
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE SET NULL,
  
  -- Transaction details
  type TEXT NOT NULL, -- 'income' or 'expense'
  amount DECIMAL(15, 2) NOT NULL,
  currency TEXT DEFAULT 'IDR',
  description TEXT,
  notes TEXT,
  
  -- Dates
  transaction_date DATE NOT NULL,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Payment method
  payment_method TEXT, -- 'cash', 'transfer', 'card', 'check', 'other'
  reference_number TEXT, -- invoice, receipt, check number
  
  -- Attachment/evidence
  attachment_url TEXT,
  attachment_name TEXT,
  
  -- Status
  status TEXT DEFAULT 'confirmed', -- 'pending', 'confirmed', 'reconciled'
  reconciled_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  tags TEXT[], -- array of tags
  is_recurring BOOLEAN DEFAULT FALSE,
  recurring_frequency TEXT, -- 'daily', 'weekly', 'monthly', 'yearly'
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on transactions
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own transactions" ON transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own transactions" ON transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own transactions" ON transactions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own transactions" ON transactions FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_transaction_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);

-- =============================================================================
-- 5. Insights Table (AI-Generated Insights & Recommendations)
-- =============================================================================
CREATE TABLE IF NOT EXISTS insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Insight details
  insight_type TEXT NOT NULL, -- 'margin_pressure', 'cost_increase', 'cashflow_risk', 'revenue_trend', 'optimization', 'alert'
  title TEXT NOT NULL,
  description TEXT,
  recommendation TEXT,
  severity TEXT DEFAULT 'info', -- 'info', 'warning', 'alert', 'critical'
  
  -- Data context
  metric_name TEXT, -- the metric this insight is about
  metric_value DECIMAL(15, 4),
  metric_change DECIMAL(15, 4), -- percentage change
  threshold TEXT, -- what threshold was crossed
  
  -- Time range
  analysis_period_start DATE,
  analysis_period_end DATE,
  
  -- Status
  status TEXT DEFAULT 'new', -- 'new', 'acknowledged', 'resolved', 'dismissed'
  acknowledged_at TIMESTAMP WITH TIME ZONE,
  
  -- AI & Metadata
  ai_model TEXT, -- 'groq', 'openai', 'claude'
  confidence_score DECIMAL(3, 2), -- 0.0 to 1.0
  language TEXT DEFAULT 'id', -- language of insight
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on insights
ALTER TABLE insights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own insights" ON insights FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own insights" ON insights FOR UPDATE USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_insights_user_id ON insights(user_id);
CREATE INDEX idx_insights_created_at ON insights(created_at);
CREATE INDEX idx_insights_status ON insights(status);

-- =============================================================================
-- 6. Audit Logs Table (For compliance & debugging)
-- =============================================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Action details
  action TEXT NOT NULL, -- 'create', 'update', 'delete', 'login', 'export'
  resource_type TEXT NOT NULL, -- 'transaction', 'category', 'subscription', 'profile'
  resource_id UUID,
  
  -- Changes
  old_values JSONB,
  new_values JSONB,
  
  -- Context
  ip_address INET,
  user_agent TEXT,
  status TEXT DEFAULT 'success', -- 'success', 'failure'
  error_message TEXT,
  
  -- Timestamp
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on audit_logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own audit logs" ON audit_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can insert audit logs" ON audit_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- =============================================================================
-- 7. Dashboard Metrics Cache Table (For performance optimization)
-- =============================================================================
CREATE TABLE IF NOT EXISTS dashboard_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Metrics
  total_income DECIMAL(15, 2) DEFAULT 0,
  total_expense DECIMAL(15, 2) DEFAULT 0,
  net_profit DECIMAL(15, 2) DEFAULT 0,
  profit_margin DECIMAL(5, 2) DEFAULT 0,
  
  -- Time period
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  period_type TEXT DEFAULT 'month', -- 'day', 'week', 'month', 'year'
  
  -- Cache metadata
  is_stale BOOLEAN DEFAULT FALSE,
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '1 hour',
  
  UNIQUE(user_id, period_start, period_end, period_type)
);

-- Enable RLS
ALTER TABLE dashboard_metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own metrics" ON dashboard_metrics FOR SELECT USING (auth.uid() = user_id);

-- =============================================================================
-- 8. Create Function: Update User Updated_at
-- =============================================================================
CREATE OR REPLACE FUNCTION update_users_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at_trigger
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_users_updated_at();

-- =============================================================================
-- 9. Create Function: Update Subscriptions Updated_at
-- =============================================================================
CREATE OR REPLACE FUNCTION update_subscriptions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER subscriptions_updated_at_trigger
BEFORE UPDATE ON subscriptions
FOR EACH ROW
EXECUTE FUNCTION update_subscriptions_updated_at();

-- =============================================================================
-- 10. Create Function: Insert User Profile on Auth Signup
-- =============================================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION handle_new_user();

-- =============================================================================
-- 11. Create Function: Initialize Default Categories for New User
-- =============================================================================
CREATE OR REPLACE FUNCTION initialize_user_categories()
RETURNS TRIGGER AS $$
BEGIN
  -- Income categories
  INSERT INTO public.categories (user_id, name, type, icon, color, is_default)
  VALUES
    (NEW.id, 'Penjualan Produk', 'income', '💰', '#10b981', true),
    (NEW.id, 'Jasa Layanan', 'income', '🛠️', '#3b82f6', true),
    (NEW.id, 'Investasi & Bunga', 'income', '📈', '#8b5cf6', true),
    (NEW.id, 'Lainnya', 'income', '📝', '#6b7280', true),
    
    -- Expense categories
    (NEW.id, 'Bahan Baku', 'expense', '📦', '#ef4444', true),
    (NEW.id, 'Gaji & Upah', 'expense', '👥', '#f97316', true),
    (NEW.id, 'Sewa & Utilitas', 'expense', '🏢', '#ec4899', true),
    (NEW.id, 'Pemasaran', 'expense', '📢', '#6366f1', true),
    (NEW.id, 'Transport & Logistik', 'expense', '🚚', '#14b8a6', true),
    (NEW.id, 'Administrasi', 'expense', '📄', '#71717a', true),
    (NEW.id, 'Lainnya', 'expense', '📝', '#6b7280', true);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_user_created
AFTER INSERT ON users
FOR EACH ROW
EXECUTE FUNCTION initialize_user_categories();

-- =============================================================================
-- 12. Create Function: Calculate Dashboard Metrics
-- =============================================================================
CREATE OR REPLACE FUNCTION calculate_dashboard_metrics(p_user_id UUID, p_period_start DATE, p_period_end DATE)
RETURNS TABLE (
  total_income DECIMAL,
  total_expense DECIMAL,
  net_profit DECIMAL,
  profit_margin DECIMAL,
  transaction_count BIGINT
) AS $$
DECLARE
  v_total_income DECIMAL;
  v_total_expense DECIMAL;
  v_net_profit DECIMAL;
  v_profit_margin DECIMAL;
  v_transaction_count BIGINT;
BEGIN
  -- Calculate totals
  SELECT COALESCE(SUM(amount), 0)
  INTO v_total_income
  FROM transactions
  WHERE user_id = p_user_id
    AND type = 'income'
    AND transaction_date BETWEEN p_period_start AND p_period_end
    AND deleted_at IS NULL;
  
  SELECT COALESCE(SUM(amount), 0)
  INTO v_total_expense
  FROM transactions
  WHERE user_id = p_user_id
    AND type = 'expense'
    AND transaction_date BETWEEN p_period_start AND p_period_end
    AND deleted_at IS NULL;
  
  v_net_profit := v_total_income - v_total_expense;
  
  -- Calculate margin
  IF v_total_income > 0 THEN
    v_profit_margin := (v_net_profit / v_total_income) * 100;
  ELSE
    v_profit_margin := 0;
  END IF;
  
  -- Count transactions
  SELECT COUNT(*)
  INTO v_transaction_count
  FROM transactions
  WHERE user_id = p_user_id
    AND transaction_date BETWEEN p_period_start AND p_period_end
    AND deleted_at IS NULL;
  
  RETURN QUERY SELECT v_total_income, v_total_expense, v_net_profit, v_profit_margin, v_transaction_count;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- 13. Initialization: Create Sample Data (Optional - for testing)
-- =============================================================================
-- This section is commented out - uncomment if needed for development testing
-- INSERT INTO categories (name, type, icon) VALUES ('Penjualan', 'income', '💰');
