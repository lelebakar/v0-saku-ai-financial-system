# SAKU Database Setup Guide

Panduan lengkap untuk setup database SAKU di Supabase.

## Prerequisites
- Supabase project sudah terhubung dengan v0
- Environment variables sudah tersetting (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY)

## Step 1: Copy SQL Schema
1. Buka file `scripts/complete-schema.sql` di project root
2. Copy seluruh isi file tersebut

## Step 2: Execute di Supabase SQL Editor
1. Login ke [Supabase Dashboard](https://supabase.com)
2. Pilih project SAKU Anda
3. Di sidebar kiri, klik **SQL Editor**
4. Klik **"+ New Query"**
5. Paste seluruh SQL schema yang sudah di-copy
6. Klik **"RUN"** untuk execute

## Step 3: Verify Tables Created
Setelah SQL berhasil di-execute (tunggu sampai selesai), lakukan verifikasi:

### Check di SQL Editor:
```sql
SELECT tablename FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;
```

Harus ada tables:
- `companies`
- `subscriptions`
- `transaction_categories`
- `transactions`
- `insights`
- `audit_logs`

### Check Enum Types:
```sql
SELECT typname FROM pg_type 
WHERE typtype = 'e' 
ORDER BY typname;
```

Harus ada enums:
- `insight_type`
- `plan_type`
- `subscription_status`
- `transaction_type`
- `user_role`

## Step 4: Check Row Level Security
Di Supabase Dashboard, buka **Database** → **Policies**

Verifikasi RLS policies sudah ada untuk semua tables. Harus ada ~20+ policies untuk:
- companies (4 policies)
- subscriptions (3 policies)
- transaction_categories (4 policies)
- transactions (4 policies)
- insights (3 policies)
- audit_logs (1 policy)

## Step 5: Create Default Categories (Optional)
Untuk memberikan pengalaman yang lebih baik, jalankan SQL ini untuk membuat default categories untuk user baru:

```sql
-- Note: Ini dilakukan via application code saat user signup
-- Database-level seeding tidak diperlukan
```

## Selesai! 🎉

Database SAKU sudah siap digunakan. Aplikasi Next.js akan otomatis:
1. Membuat akun user saat signup
2. Membuat company record
3. Membuat free subscription
4. Mengelola transaksi dengan RLS security

## Troubleshooting

### "relation does not exist" error
- Pastikan SQL sudah di-run sampai selesai di Supabase SQL Editor
- Refresh browser dan coba lagi

### "permission denied" error
- Pastikan Supabase API Keys sudah benar
- Verifikasi RLS policies sudah di-create

### Transaksi tidak tersimpan
- Pastikan RLS policies untuk `transactions` table sudah ada
- Check di Supabase Dashboard → Database → Policies

Untuk bantuan lebih lanjut, hubungi support atau buat issue di GitHub repository.
