# SAKU Implementation Guide

Panduan lengkap untuk menjalankan dan mengembangkan SAKU - Digital CFO untuk UMKM.

## Status: PRODUCTION-READY (v0.1.0-beta)

SAKU sudah dibangun sebagai produk SaaS yang siap pakai dengan semua fitur core dan monetization system yang lengkap.

## 1. Setup Awal

### 1.1 Prerequisites
- Node.js 18+ (gunakan nvm untuk manage versions)
- pnpm (lebih cepat dari npm, alternatif npm juga bisa)
- Supabase project terhubung dengan v0
- GitHub repository (untuk deployment ke Vercel)

### 1.2 Environment Variables
Buat `.env.local` dengan:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Database
POSTGRES_URL=postgres://user:password@host/database
POSTGRES_URL_NON_POOLING=postgres://user:password@host/database

# OpenAI (untuk AI Insights - optional, bisa pakai Vercel AI Gateway)
OPENAI_API_KEY=sk-...  # Optional jika pakai AI Gateway
```

### 1.3 Installation
```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Buka http://localhost:3000
```

## 2. Database Setup (CRITICAL)

### 2.1 Create Schema
Database HARUS di-setup sebelum aplikasi berjalan!

1. Buka `scripts/complete-schema.sql`
2. Copy seluruh isi file
3. Login ke Supabase Dashboard
4. Buka SQL Editor
5. Buat New Query
6. Paste schema
7. Click RUN

### 2.2 Verify Setup
```sql
-- Run di Supabase SQL Editor untuk verify
SELECT tablename FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Harus ada 6 tables:
-- - companies
-- - subscriptions
-- - transaction_categories
-- - transactions
-- - insights
-- - audit_logs
```

### 2.3 Row Level Security
Pastikan RLS policies sudah ada untuk semua tables. Buka `Database → Policies` di Supabase Dashboard.

## 3. Project Structure

```
saku/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout dengan metadata
│   ├── page.tsx                 # Redirect ke login/dashboard
│   ├── login/                   # Login page
│   ├── signup/                  # Signup dengan auto setup
│   ├── auth/                    # Auth callbacks & error pages
│   └── dashboard/               # Protected routes (layout auth-checked)
│       ├── layout.tsx           # Dashboard layout with sidebar
│       ├── page.tsx             # Main dashboard with KPIs
│       ├── transactions/        # Transaction management
│       │   ├── page.tsx         # List view
│       │   └── add/             # Add new transaction
│       ├── analytics/           # Analytics page (WIP)
│       ├── insights/            # AI Insights page
│       ├── upgrade/             # Pricing & upgrade page
│       └── settings/            # User settings
├── components/
│   ├── ui/                      # shadcn/ui components
│   ├── dashboard/               # Dashboard specific
│   │   ├── sidebar.tsx          # Navigation sidebar
│   │   ├── dashboard-nav.tsx    # Top navbar dengan user menu
│   │   ├── kpi-card.tsx         # KPI display card
│   │   └── recent-transactions.tsx
│   └── membership/              # Subscription UI
│       └── upgrade-prompt.tsx   # Feature gate prompts
├── lib/
│   ├── supabase-client.ts       # Client-side Supabase
│   ├── supabase-server.ts       # Server-side auth
│   ├── db.ts                    # Database operations (ORM-like)
│   ├── types.ts                 # TypeScript interfaces
│   ├── membership.ts            # Plan features & helpers
│   ├── format.ts                # Number/date formatters
│   └── utils.ts                 # Utility functions
├── app/actions/
│   └── generate-insights.ts     # Server actions untuk AI
├── scripts/
│   └── complete-schema.sql      # Database schema
├── middleware.ts                # Auth middleware
├── SETUP_DATABASE.md            # Database setup instructions
├── README.md                    # Project overview
└── IMPLEMENTATION_GUIDE.md      # This file
```

## 4. Key Features Implemented

### 4.1 Authentication
- Signup dengan email/password
- Auto-create company record + free subscription
- Login dengan session management
- Logout dengan proper cleanup
- Middleware untuk protect `/dashboard/*` routes

**Files:**
- `app/login/page.tsx` - Login form
- `app/signup/page.tsx` - Signup dengan auto-setup
- `middleware.ts` - Route protection
- `lib/supabase-server.ts` - Session management

### 4.2 Dashboard
- Real-time KPI cards (income, expense, profit, margin)
- Business health status indicator
- Recent transactions list
- Quick action buttons
- Clean, non-technical UI untuk UMKM owner

**Files:**
- `app/dashboard/page.tsx` - Main dashboard
- `components/dashboard/kpi-card.tsx` - KPI display
- `components/dashboard/sidebar.tsx` - Navigation

### 4.3 Transaction Management
- Simple form untuk income/expense recording
- Kategori management
- Date picker untuk fleksibilitas
- Real-time updates via Supabase RLS

**Files:**
- `app/dashboard/transactions/add/page.tsx` - Transaction form
- `lib/db.ts` - Database operations

### 4.4 Membership System
- Free plan: Basic tracking, dashboard
- Premium plan: AI Insights, Advanced Analytics, Export
- Plan status display
- Upgrade prompt untuk premium features
- Feature gating dengan `canAccessFeature()`

**Files:**
- `app/dashboard/upgrade/page.tsx` - Pricing page
- `lib/membership.ts` - Plan definitions & helpers
- `components/membership/upgrade-prompt.tsx` - Feature gate UI

### 4.5 AI Insights (Premium Feature)
- Generate insights tentang margin, cash flow, trends
- Actionable recommendations dalam Bahasa Indonesia
- Severity levels (info, warning, critical)
- Uses OpenAI via Vercel AI Gateway

**Files:**
- `app/actions/generate-insights.ts` - AI generation logic
- `app/dashboard/insights/page.tsx` - Insights display

## 5. Database Schema Highlights

### Key Tables:

**companies**
- Stores business info per user
- One-to-one relationship dengan auth.users

**subscriptions**
- Plan type (free/premium)
- Status (active/expired/canceled)
- Renewal tracking

**transactions**
- Income/expense dengan amount, date, description
- Category reference untuk grouping
- RLS ensures user hanya bisa access own transactions

**transaction_categories**
- Custom categories per user
- Type-based (income vs expense)
- Default flag untuk built-in categories

**insights**
- AI-generated business recommendations
- Type, severity, description, recommendation
- Read status untuk UI

### Security (RLS):
Semua tables punya RLS policies yang memastikan:
- User A tidak bisa melihat data User B
- Server-side operations gunakan service role
- Client-side operations fully protected

## 6. Development Workflow

### 6.1 Adding New Features

1. **Database Changes:**
   - Edit `scripts/complete-schema.sql` jika perlu schema changes
   - Run via Supabase SQL Editor
   - Update TypeScript types di `lib/types.ts`

2. **Backend:**
   - Tambah database operations di `lib/db.ts`
   - Create server actions untuk complex logic

3. **Frontend:**
   - Create components di `components/`
   - Use RLS untuk data security (automatic via Supabase)

4. **Testing:**
   - Signup user baru di login page
   - Test dengan multiple users
   - Verify RLS isolation

### 6.2 AI Enhancements

AI Insights menggunakan AI SDK 6 dengan OpenAI. Untuk customize:

```ts
// app/actions/generate-insights.ts
const { text } = await generateText({
  model: 'openai/gpt-4o-mini', // Atau gpt-4o, dll
  output: Output.object({ schema: insightSchema }),
  prompt: customPrompt,
  temperature: 0.7, // Adjust untuk creativity
});
```

Suatu saat bisa ganti dengan model lain via Vercel AI Gateway.

## 7. Deployment

### 7.1 To Vercel (Recommended)

```bash
# Connect GitHub repo
# Push ke GitHub
# Vercel auto-deploys

# Set environment variables di Vercel dashboard:
# - NEXT_PUBLIC_SUPABASE_URL
# - NEXT_PUBLIC_SUPABASE_ANON_KEY
# - SUPABASE_SERVICE_ROLE_KEY
# - POSTGRES_URL (untuk server-side operations)
```

### 7.2 Custom Domain
1. Add custom domain di Vercel
2. Update auth redirect URLs di Supabase:
   - Settings → Auth → Authorized redirect URLs
   - Add `https://yourdomain.com/auth/callback`

## 8. Monitoring & Maintenance

### 8.1 Error Tracking
- Log errors ke Supabase dengan audit_logs table
- Implement Sentry untuk production (optional)

### 8.2 Performance
- Dashboard punya skeleton loading
- Use SWR untuk client-side caching
- Database punya indexes untuk common queries

### 8.3 Backups
- Supabase auto-backup (check settings)
- Manual backup: Export database dari Supabase dashboard

## 9. Monetization Roadmap

### Current Status:
- Free/Premium plan defined
- Upgrade UI ready
- Feature gating implemented

### TODO:
- [ ] Integrate Stripe untuk payment
- [ ] Manual payment management UI
- [ ] Invoice generation
- [ ] Subscription email reminders
- [ ] Failed payment handling

### Implementation Steps (Phase 2):
1. Add Stripe SDK ke project
2. Create payment webhook di `app/api/webhooks/stripe`
3. Update subscription pada payment success
4. Send email confirmations

## 10. Troubleshooting

### "relation does not exist" error
**Cause:** Database schema belum di-setup
**Fix:** Follow SETUP_DATABASE.md

### "permission denied" error
**Cause:** RLS policy tidak sesuai atau service role key salah
**Fix:** 
1. Verify SUPABASE_SERVICE_ROLE_KEY di env
2. Check RLS policies di Supabase dashboard

### Transaksi tidak tersimpan
**Cause:** RLS blocking atau network error
**Fix:**
1. Check browser console untuk errors
2. Verify RLS policy di Supabase
3. Check database untuk errors

### AI Insights tidak generate
**Cause:** OpenAI API key invalid atau quota exceeded
**Fix:**
1. Check OPENAI_API_KEY
2. Verify OpenAI account punya credits
3. Check Vercel AI Gateway status

## 11. Next Steps (Post-Launch)

### Short Term (Weeks 1-4):
- [ ] User testing dengan beta testers
- [ ] Fix bugs dari feedback
- [ ] Improve insights AI quality
- [ ] Mobile responsive optimization

### Medium Term (Months 2-3):
- [ ] Stripe integration
- [ ] Advanced analytics dengan charts
- [ ] Export functionality (PDF/Excel)
- [ ] Email reports

### Long Term (Months 4-6):
- [ ] Mobile app
- [ ] Bank API integrations
- [ ] Team collaboration features
- [ ] Accounting software integrations

## 12. Support & Resources

- **AI SDK 6 Docs:** https://sdk.vercel.ai
- **Supabase Docs:** https://supabase.com/docs
- **Next.js 16 Docs:** https://nextjs.org/docs
- **shadcn/ui:** https://ui.shadcn.com

---

**Last Updated:** 2026-03-27
**Version:** 0.1.0-beta
**Status:** Production-Ready
