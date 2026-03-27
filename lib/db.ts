import { createClient } from '@/lib/supabase-client';
import {
  Company,
  Subscription,
  Transaction,
  TransactionCategory,
  Insight,
  FinancialSummary,
  PlanType,
} from '@/lib/types';

const supabase = createClient();

// ============================================
// COMPANY OPERATIONS
// ============================================

export async function getCompany(userId: string) {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // No rows returned
    throw error;
  }
  return data as Company;
}

export async function createCompany(
  userId: string,
  company: Partial<Company>
) {
  const { data, error } = await supabase
    .from('companies')
    .insert([{ ...company, user_id: userId }])
    .select()
    .single();

  if (error) throw error;
  return data as Company;
}

export async function updateCompany(
  userId: string,
  company: Partial<Company>
) {
  const { data, error } = await supabase
    .from('companies')
    .update(company)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return data as Company;
}

// ============================================
// SUBSCRIPTION OPERATIONS
// ============================================

export async function getSubscription(userId: string) {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // No subscription yet
    throw error;
  }
  return data as Subscription;
}

export async function getPlanType(userId: string): Promise<PlanType> {
  const { data, error } = await supabase
    .rpc('check_subscription_status', { p_user_id: userId });

  if (error) {
    console.error('Error checking subscription:', error);
    return 'free';
  }

  return (data || 'free') as PlanType;
}

export async function createSubscription(
  userId: string,
  planType: PlanType = 'free'
) {
  const { data, error } = await supabase
    .from('subscriptions')
    .insert([
      {
        user_id: userId,
        plan_type: planType,
        status: 'active',
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data as Subscription;
}

export async function updateSubscription(
  userId: string,
  update: Partial<Subscription>
) {
  const { data, error } = await supabase
    .from('subscriptions')
    .update(update)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return data as Subscription;
}

// ============================================
// TRANSACTION OPERATIONS
// ============================================

export async function getTransactions(
  userId: string,
  startDate?: string,
  endDate?: string,
  limit = 50,
  offset = 0
) {
  let query = supabase
    .from('transactions')
    .select('*', { count: 'exact' })
    .eq('user_id', userId);

  if (startDate) {
    query = query.gte('date', startDate);
  }

  if (endDate) {
    query = query.lte('date', endDate);
  }

  const { data, error, count } = await query
    .order('date', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return { data: (data || []) as Transaction[], total: count || 0 };
}

export async function getTransactionsByCategory(
  userId: string,
  categoryId: string
) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .eq('category_id', categoryId)
    .order('date', { ascending: false });

  if (error) throw error;
  return data as Transaction[];
}

export async function createTransaction(
  userId: string,
  transaction: Omit<Transaction, 'id' | 'user_id' | 'created_at' | 'updated_at'>
) {
  const { data, error } = await supabase
    .from('transactions')
    .insert([{ ...transaction, user_id: userId }])
    .select()
    .single();

  if (error) throw error;
  return data as Transaction;
}

export async function updateTransaction(
  transactionId: string,
  update: Partial<Transaction>
) {
  const { data, error } = await supabase
    .from('transactions')
    .update(update)
    .eq('id', transactionId)
    .select()
    .single();

  if (error) throw error;
  return data as Transaction;
}

export async function deleteTransaction(transactionId: string) {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', transactionId);

  if (error) throw error;
}

// ============================================
// CATEGORY OPERATIONS
// ============================================

export async function getCategories(userId: string) {
  const { data, error } = await supabase
    .from('transaction_categories')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('name');

  if (error) throw error;
  return data as TransactionCategory[];
}

export async function createCategory(
  userId: string,
  category: Omit<TransactionCategory, 'id' | 'user_id' | 'created_at'>
) {
  const { data, error } = await supabase
    .from('transaction_categories')
    .insert([{ ...category, user_id: userId }])
    .select()
    .single();

  if (error) throw error;
  return data as TransactionCategory;
}

export async function updateCategory(
  categoryId: string,
  update: Partial<TransactionCategory>
) {
  const { data, error } = await supabase
    .from('transaction_categories')
    .update(update)
    .eq('id', categoryId)
    .select()
    .single();

  if (error) throw error;
  return data as TransactionCategory;
}

export async function deleteCategory(categoryId: string) {
  const { error } = await supabase
    .from('transaction_categories')
    .delete()
    .eq('id', categoryId);

  if (error) throw error;
}

// ============================================
// INSIGHTS OPERATIONS
// ============================================

export async function getInsights(userId: string, limit = 20) {
  const { data, error } = await supabase
    .from('insights')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data as Insight[];
}

export async function getUnreadInsights(userId: string) {
  const { data, error } = await supabase
    .from('insights')
    .select('*')
    .eq('user_id', userId)
    .eq('is_read', false)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Insight[];
}

export async function createInsight(
  userId: string,
  insight: Omit<Insight, 'id' | 'user_id' | 'created_at' | 'is_read'>
) {
  const { data, error } = await supabase
    .from('insights')
    .insert([{ ...insight, user_id: userId, is_read: false }])
    .select()
    .single();

  if (error) throw error;
  return data as Insight;
}

export async function markInsightAsRead(insightId: string) {
  const { data, error } = await supabase
    .from('insights')
    .update({ is_read: true })
    .eq('id', insightId)
    .select()
    .single();

  if (error) throw error;
  return data as Insight;
}

// ============================================
// FINANCIAL ANALYTICS
// ============================================

export async function getFinancialSummary(
  userId: string,
  startDate: string,
  endDate: string
): Promise<FinancialSummary> {
  const { data, error } = await supabase
    .rpc('get_financial_summary', {
      p_user_id: userId,
      p_start_date: startDate,
      p_end_date: endDate,
    });

  if (error) throw error;

  const result = data?.[0] || {
    total_income: 0,
    total_expense: 0,
    net_profit: 0,
    transaction_count: 0,
  };

  return {
    totalIncome: Number(result.total_income) || 0,
    totalExpense: Number(result.total_expense) || 0,
    netProfit: Number(result.net_profit) || 0,
    transactionCount: Number(result.transaction_count) || 0,
    marginPercentage:
      result.total_income > 0
        ? ((Number(result.net_profit) / Number(result.total_income)) * 100) | 0
        : 0,
    avgTransactionValue:
      result.transaction_count > 0
        ? Number(result.total_income) / Number(result.transaction_count)
        : 0,
  };
}

export async function getDailySummary(userId: string, date: string) {
  const { data, error } = await supabase
    .rpc('get_daily_summary', {
      p_user_id: userId,
      p_date: date,
    });

  if (error) throw error;

  const result = data?.[0] || {
    date,
    income: 0,
    expense: 0,
    net: 0,
  };

  return {
    date: result.date,
    income: Number(result.income) || 0,
    expense: Number(result.expense) || 0,
    net: Number(result.net) || 0,
  };
}
