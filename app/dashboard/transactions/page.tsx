'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function TransactionsPage() {
  return (
    <div className="flex-1 bg-background">
      <div className="border-b border-border">
        <div className="p-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Transaksi</h1>
            <p className="text-muted-foreground mt-2">
              Kelola semua transaksi pemasukan dan pengeluaran Anda
            </p>
          </div>
          <Button asChild>
            <Link href="/dashboard/transactions/add">
              <Plus className="w-4 h-4 mr-2" />
              Transaksi Baru
            </Link>
          </Button>
        </div>
      </div>

      <div className="p-8">
        <Card className="p-12 text-center">
          <h3 className="text-xl font-semibold mb-2">Belum ada transaksi</h3>
          <p className="text-muted-foreground mb-6">
            Mulai catat transaksi pemasukan dan pengeluaran Anda untuk melihat
            analytics yang lebih detail
          </p>
          <Button asChild>
            <Link href="/dashboard/transactions/add">Catat Transaksi Pertama</Link>
          </Button>
        </Card>
      </div>
    </div>
  );
}
