-- SAKU: Create Functions and Triggers

-- =============================================================================
-- Update Users Updated_at Trigger
-- =============================================================================
CREATE OR REPLACE FUNCTION public.update_users_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS users_updated_at_trigger ON public.users;
CREATE TRIGGER users_updated_at_trigger
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.update_users_updated_at();

-- =============================================================================
-- Update Subscriptions Updated_at Trigger
-- =============================================================================
CREATE OR REPLACE FUNCTION public.update_subscriptions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS subscriptions_updated_at_trigger ON public.subscriptions;
CREATE TRIGGER subscriptions_updated_at_trigger
BEFORE UPDATE ON public.subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_subscriptions_updated_at();

-- =============================================================================
-- Insert User Profile on Auth Signup
-- =============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- Initialize Default Categories for New User
-- =============================================================================
CREATE OR REPLACE FUNCTION public.initialize_user_categories()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.categories (user_id, name, type, icon, color, is_default)
  VALUES
    (NEW.id, 'Penjualan Produk', 'income', '💰', '#10b981', true),
    (NEW.id, 'Jasa Layanan', 'income', '🛠️', '#3b82f6', true),
    (NEW.id, 'Investasi & Bunga', 'income', '📈', '#8b5cf6', true),
    (NEW.id, 'Lainnya', 'income', '📝', '#6b7280', true),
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

DROP TRIGGER IF EXISTS on_user_created ON public.users;
CREATE TRIGGER on_user_created
AFTER INSERT ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.initialize_user_categories();

-- =============================================================================
-- Calculate Dashboard Metrics Function
-- =============================================================================
CREATE OR REPLACE FUNCTION public.calculate_dashboard_metrics(p_user_id UUID, p_period_start DATE, p_period_end DATE)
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
  SELECT COALESCE(SUM(amount), 0)
  INTO v_total_income
  FROM public.transactions
  WHERE user_id = p_user_id
    AND type = 'income'
    AND transaction_date BETWEEN p_period_start AND p_period_end
    AND deleted_at IS NULL;
  
  SELECT COALESCE(SUM(amount), 0)
  INTO v_total_expense
  FROM public.transactions
  WHERE user_id = p_user_id
    AND type = 'expense'
    AND transaction_date BETWEEN p_period_start AND p_period_end
    AND deleted_at IS NULL;
  
  v_net_profit := v_total_income - v_total_expense;
  
  IF v_total_income > 0 THEN
    v_profit_margin := (v_net_profit / v_total_income) * 100;
  ELSE
    v_profit_margin := 0;
  END IF;
  
  SELECT COUNT(*)
  INTO v_transaction_count
  FROM public.transactions
  WHERE user_id = p_user_id
    AND transaction_date BETWEEN p_period_start AND p_period_end
    AND deleted_at IS NULL;
  
  RETURN QUERY SELECT v_total_income, v_total_expense, v_net_profit, v_profit_margin, v_transaction_count;
END;
$$ LANGUAGE plpgsql;
