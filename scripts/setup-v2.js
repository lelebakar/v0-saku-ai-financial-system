import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('[v0] Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupDatabase() {
  try {
    console.log('[v0] Starting database setup...');

    // Enable extensions
    console.log('[v0] Enabling extensions...');
    await supabase.rpc('execute', {
      sql: `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
            CREATE EXTENSION IF NOT EXISTS "pgcrypto";`
    }).then(async ({ error }) => {
      if (error) {
        console.warn('[v0] Extensions might already exist:', error.message);
      }
    });

    // Create enum types
    console.log('[v0] Creating enum types...');
    const enums = [
      `CREATE TYPE IF NOT EXISTS user_role AS ENUM ('owner', 'staff', 'viewer');`,
      `CREATE TYPE IF NOT EXISTS plan_type AS ENUM ('free', 'premium');`,
      `CREATE TYPE IF NOT EXISTS subscription_status AS ENUM ('active', 'expired', 'canceled');`,
      `CREATE TYPE IF NOT EXISTS transaction_type AS ENUM ('income', 'expense');`,
      `CREATE TYPE IF NOT EXISTS insight_type AS ENUM ('margin_pressure', 'cost_increase', 'cashflow_risk', 'revenue_trend', 'general');`
    ];

    for (const enumType of enums) {
      await supabase.rpc('execute', { sql: enumType }).then(({ error }) => {
        if (error && !error.message?.includes('already exists')) {
          console.warn('[v0] Enum creation warning:', error.message);
        }
      });
    }

    // Create tables
    console.log('[v0] Creating tables...');
    
    const tables = [
      `CREATE TABLE IF NOT EXISTS companies (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        industry VARCHAR(100),
        logo_url VARCHAR(500),
        phone VARCHAR(20),
        email VARCHAR(255),
        address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id)
      );`,
      
      `CREATE TABLE IF NOT EXISTS subscriptions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        plan_type plan_type NOT NULL DEFAULT 'free',
        status subscription_status NOT NULL DEFAULT 'active',
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expired_at TIMESTAMP,
        canceled_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`,
      
      `CREATE TABLE IF NOT EXISTS transaction_categories (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        type transaction_type NOT NULL,
        icon VARCHAR(50),
        color VARCHAR(7),
        is_default BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, name, type)
      );`,
      
      `CREATE TABLE IF NOT EXISTS transactions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        category_id UUID REFERENCES transaction_categories(id) ON DELETE SET NULL,
        type transaction_type NOT NULL,
        amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
        description VARCHAR(255),
        date DATE NOT NULL,
        notes TEXT,
        attachment_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`,
      
      `CREATE TABLE IF NOT EXISTS insights (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        insight_type insight_type NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        severity VARCHAR(20) DEFAULT 'info',
        recommendation TEXT,
        data JSONB,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`,
      
      `CREATE TABLE IF NOT EXISTS audit_logs (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
        action VARCHAR(100) NOT NULL,
        resource VARCHAR(100),
        resource_id UUID,
        changes JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`
    ];

    for (let i = 0; i < tables.length; i++) {
      await supabase.rpc('execute', { sql: tables[i] }).then(({ error }) => {
        if (error && !error.message?.includes('already exists')) {
          console.warn(`[v0] Table ${i + 1} creation warning:`, error.message);
        }
      });
    }

    // Create indexes
    console.log('[v0] Creating indexes...');
    const indexes = [
      `CREATE INDEX IF NOT EXISTS idx_companies_user_id ON companies(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);`,
      `CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);`,
      `CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);`,
      `CREATE INDEX IF NOT EXISTS idx_transaction_categories_user_id ON transaction_categories(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_insights_user_id ON insights(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_insights_created_at ON insights(created_at DESC);`,
      `CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);`
    ];

    for (const index of indexes) {
      await supabase.rpc('execute', { sql: index }).then(({ error }) => {
        if (error && !error.message?.includes('already exists')) {
          console.warn('[v0] Index creation warning:', error.message);
        }
      });
    }

    // Enable RLS
    console.log('[v0] Enabling Row Level Security...');
    const rlsEnable = [
      `ALTER TABLE companies ENABLE ROW LEVEL SECURITY;`,
      `ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;`,
      `ALTER TABLE transaction_categories ENABLE ROW LEVEL SECURITY;`,
      `ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;`,
      `ALTER TABLE insights ENABLE ROW LEVEL SECURITY;`,
      `ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;`
    ];

    for (const rls of rlsEnable) {
      await supabase.rpc('execute', { sql: rls }).then(({ error }) => {
        if (error && !error.message?.includes('already enabled')) {
          console.warn('[v0] RLS enable warning:', error.message);
        }
      });
    }

    console.log('[v0] Database setup completed!');
    process.exit(0);
  } catch (error) {
    console.error('[v0] Database setup failed:', error);
    process.exit(1);
  }
}

setupDatabase();
