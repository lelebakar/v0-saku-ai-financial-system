'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/supabase-server';
import { getFinancialSummary, getCompany } from '@/lib/db';
import { getTransactions } from '@/lib/db';
import { FinancialSummary, Transaction, Company } from '@/lib/types';
import { KPICard } from '@/components/dashboard/kpi-card';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';
import { AlertCircle, TrendingUp, TrendingDown, DollarSign, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase-client';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push('/login');
          return;
        }

        setUserId(user.id);

        // Load company info
        const companyData = await getCompany(user.id);
        setCompany(companyData);

        // Get current month range
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
          .toISOString()
          .split('T')[0];
        const endDate = now.toISOString().split('T')[0];

        // Load financial summary
        const summaryData = await getFinancialSummary(
          user.id,
          startDate,
          endDate
        );
        setSummary(summaryData);

        // Load recent transactions
        const { data: txns } = await getTransactions(user.id, startDate, endDate, 10);
        setRecentTransactions(txns);
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [router, supabase]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!summary || !userId) {
    return (
      <div className="p-8">
        <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 flex items-start gap-4">
          <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">Data tidak tersedia</h3>
            <p className="text-sm text-yellow-800 dark:text-yellow-200 mt-1">
              Silakan refresh halaman atau hubungi support jika masalah berlanjut.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-background">
      {/* Header */}
      <div className="border-b border-border">
        <div className="p-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold">Halo, {company?.name || 'Pengusaha'}! 👋</h1>
              <p className="text-muted-foreground mt-2">
                Ini adalah ringkasan keuangan bisnis Anda bulan ini
              </p>
            </div>
            <Button asChild>
              <Link href="/dashboard/transactions/add">+ Catat Transaksi</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            label="Total Pemasukan"
            value={summary.totalIncome}
            change={12}
            icon={<ArrowDownLeft className="w-5 h-5" />}
            color="bg-blue-100 dark:bg-blue-950"
            textColor="text-blue-700 dark:text-blue-300"
          />
          <KPICard
            label="Total Pengeluaran"
            value={summary.totalExpense}
            change={-5}
            icon={<ArrowUpRight className="w-5 h-5" />}
            color="bg-red-100 dark:bg-red-950"
            textColor="text-red-700 dark:text-red-300"
          />
          <KPICard
            label="Laba Bersih"
            value={summary.netProfit}
            change={summary.marginPercentage}
            icon={<TrendingUp className="w-5 h-5" />}
            color={summary.netProfit > 0 ? "bg-green-100 dark:bg-green-950" : "bg-orange-100 dark:bg-orange-950"}
            textColor={summary.netProfit > 0 ? "text-green-700 dark:text-green-300" : "text-orange-700 dark:text-orange-300"}
          />
          <KPICard
            label="Margin Keuntungan"
            value={`${summary.marginPercentage}%`}
            suffix=""
            change={summary.marginPercentage > 30 ? 5 : -3}
            icon={<DollarSign className="w-5 h-5" />}
            color="bg-purple-100 dark:bg-purple-950"
            textColor="text-purple-700 dark:text-purple-300"
          />
        </div>

        {/* Health Status & Recent Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Health Status */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-semibold mb-4">Status Kesehatan Usaha</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm">Arus kas sehat</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-sm">Biaya naik 5% MoM</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm">Margin margin sehat</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="lg:col-span-2">
            <RecentTransactions transactions={recentTransactions} />
          </div>
        </div>
      </div>
    </div>
  );
}
