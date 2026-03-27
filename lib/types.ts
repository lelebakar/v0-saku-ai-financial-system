// Database Enums
export type UserRole = 'owner' | 'staff' | 'viewer';
export type PlanType = 'free' | 'premium';
export type SubscriptionStatus = 'active' | 'expired' | 'canceled';
export type TransactionType = 'income' | 'expense';
export type InsightType = 'margin_pressure' | 'cost_increase' | 'cashflow_risk' | 'revenue_trend' | 'general';

// Database Models
export interface Company {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  industry?: string;
  logo_url?: string;
  phone?: string;
  email?: string;
  address?: string;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_type: PlanType;
  status: SubscriptionStatus;
  started_at: string;
  expired_at?: string;
  canceled_at?: string;
  created_at: string;
  updated_at: string;
}

export interface TransactionCategory {
  id: string;
  user_id: string;
  name: string;
  type: TransactionType;
  icon?: string;
  color?: string;
  is_default: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id?: string;
  type: TransactionType;
  amount: number;
  description?: string;
  date: string;
  notes?: string;
  attachment_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Insight {
  id: string;
  user_id: string;
  insight_type: InsightType;
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical';
  recommendation?: string;
  data?: Record<string, any>;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  resource?: string;
  resource_id?: string;
  changes?: Record<string, any>;
  created_at: string;
}

// Financial Summary
export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  transactionCount: number;
  marginPercentage: number;
  avgTransactionValue: number;
}

export interface DailySummary {
  date: string;
  income: number;
  expense: number;
  net: number;
}

// Pagination
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
