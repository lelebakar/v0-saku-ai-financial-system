# SAKU - Digital CFO untuk UMKM

SAKU adalah platform finansial web-based yang dirancang khusus untuk pemilik UMKM. Sistem ini memudahkan pelacakan arus kas, analisis margin, dan pengambilan keputusan bisnis dengan insights otomatis berbasis AI.

## 🎯 Visi

Menjadi "Digital CFO" yang mudah digunakan, terjangkau, dan scalable untuk ribuan UMKM Indonesia.

## ✨ Fitur Utama

### 1. **Dashboard Real-time**
- KPI cards untuk income, expense, net profit, margin
- Health status indicator bisnis
- Recent transactions display
- Quick action buttons

### 2. **Pencatatan Transaksi**
- Simple form untuk income dan expense
- Kategorisasi otomatis
- Date picker untuk fleksibilitas
- Multi-currency ready (IDR default)

### 3. **Analytics & Insights** (Coming Soon)
- Dashboard analytics dengan charts
- AI-powered insights untuk:
  - Deteksi penurunan margin
  - Warning cash flow negatif
  - Trend analysis
  - Rekomendasi bisnis

### 4. **Membership System**
- **Free Plan**: Basic transaction tracking, dashboard view
- **Premium Plan**: Advanced analytics, unlimited insights, export laporan

### 5. **Security & Privacy**
- Row Level Security (RLS) di database level
- Secure authentication via Supabase
- Data isolation per user

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ dan npm/pnpm
- Supabase project dengan database PostgreSQL
- GitHub account untuk CI/CD (optional)

### Installation

1. **Clone repository**
```bash
git clone <repo-url>
cd saku
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Setup Environment Variables**
Buat file `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key
POSTGRES_URL=your_postgres_url
```

4. **Setup Database Schema**
Ikuti panduan di `SETUP_DATABASE.md` untuk:
- Copy SQL schema dari `scripts/complete-schema.sql`
- Execute di Supabase SQL Editor
- Verifikasi tables dan policies

5. **Run Development Server**
```bash
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

## 📁 Project Structure

```
saku/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Root page (redirect)
│   ├── login/                   # Login page
│   ├── signup/                  # Signup page
│   ├── auth/                    # Auth callbacks
│   └── dashboard/               # Protected dashboard routes
│       ├── layout.tsx
│       ├── page.tsx             # Main dashboard
│       ├── transactions/        # Transaction management
│       ├── analytics/           # Analytics (WIP)
│       ├── insights/            # AI Insights (WIP)
│       └── settings/            # User settings
├── components/
│   ├── ui/                      # shadcn/ui components
│   └── dashboard/               # Dashboard-specific components
│       ├── sidebar.tsx
│       ├── dashboard-nav.tsx
│       ├── kpi-card.tsx
│       └── recent-transactions.tsx
├── lib/
│   ├── supabase-client.ts       # Supabase client setup
│   ├── supabase-server.ts       # Server-side auth
│   ├── db.ts                    # Database operations
│   ├── types.ts                 # TypeScript types
│   ├── format.ts                # Utility formatters
│   └── utils.ts                 # General utilities
├── scripts/
│   └── complete-schema.sql      # Database schema
├── middleware.ts                # Auth middleware
├── SETUP_DATABASE.md            # Database setup guide
└── README.md                    # This file
```

## 🔐 Authentication Flow

1. User daftar di `/signup` dengan email + password
2. Email verification link dikirim
3. User verifikasi email via link
4. Sistem otomatis membuat:
   - Company record
   - Free subscription
   - Default transaction categories
5. User redirect ke dashboard
6. Middleware protect all `/dashboard/*` routes

## 💾 Database Schema

Lihat `scripts/complete-schema.sql` untuk detail lengkap.

**Main Tables:**
- `companies` - Info perusahaan user
- `subscriptions` - Plan dan status langganan
- `transactions` - Pencatatan income/expense
- `transaction_categories` - Kategori custom per user
- `insights` - AI-generated insights
- `audit_logs` - Log untuk compliance

**Security:**
- RLS (Row Level Security) enabled di semua tables
- Users hanya bisa akses data mereka sendiri
- Service role untuk backend operations

## 🛠️ Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui
- **Database**: PostgreSQL via Supabase
- **Auth**: Supabase Auth
- **Hosting**: Vercel (recommended)
- **AI**: OpenAI API (via Vercel AI Gateway)

## 📋 Development Roadmap

### Phase 1: Core ✅ (Current)
- [x] Authentication system
- [x] Transaction management
- [x] Basic dashboard
- [x] Database schema
- [ ] Database seed script

### Phase 2: Membership & Monetization
- [ ] Free/Premium plan segregation
- [ ] Payment integration (Stripe)
- [ ] Plan upgrade flow
- [ ] Feature access control

### Phase 3: AI & Insights
- [ ] OpenAI integration
- [ ] Daily insights generation
- [ ] Anomaly detection
- [ ] Recommendations engine

### Phase 4: Advanced Analytics
- [ ] Dashboard charts (Recharts)
- [ ] Export functionality
- [ ] Custom reports
- [ ] Forecasting tools

### Phase 5: Team & Collaboration
- [ ] Multi-user company support
- [ ] Role-based access control
- [ ] Shared workspaces
- [ ] Audit trails

### Phase 6: Mobile & Integrations
- [ ] Mobile app
- [ ] Bank API integrations
- [ ] Accounting software sync
- [ ] API for partners

## 📈 Performance Metrics

Target KPIs untuk production:
- Lighthouse score: >90
- First contentful paint: <1.5s
- Time to interactive: <3s
- Error rate: <0.1%
- Uptime: 99.9%

## 🤝 Contributing

Kontribusi welcome! Silakan:
1. Fork repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

Proprietary - PT SAKU Technology

## 💬 Support

- Email: support@saku.id
- WhatsApp: +62 XXX XXXX XXXX
- GitHub Issues: [Link ke issues]

## 🙏 Acknowledgments

- Inspired by Xero, QuickBooks untuk UMKM Indonesia
- Design system based on shadcn/ui
- Thanks to Vercel for excellent Next.js & Supabase for auth

---

**Built with ❤️ for Indonesian UMKM**

Last updated: 2026-03-27
Version: 0.1.0-beta
