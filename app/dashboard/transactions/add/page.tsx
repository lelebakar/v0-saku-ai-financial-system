'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-client';
import { createTransaction, getCategories } from '@/lib/db';
import { TransactionCategory } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import {
  FieldGroup,
  FieldLabel,
  Field,
} from '@/components/ui/field';
import { AlertCircle, Loader2, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export default function AddTransactionPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [categories, setCategories] = useState<TransactionCategory[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    async function loadData() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push('/login');
          return;
        }

        setUserId(user.id);

        // Load categories
        const cats = await getCategories(user.id);
        setCategories(cats);
      } catch (err) {
        console.error('Error loading data:', err);
        setError('Gagal memuat data kategori');
      }
    }

    loadData();
  }, [supabase, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!userId) {
        setError('User tidak ditemukan');
        return;
      }

      if (!amount || parseFloat(amount) <= 0) {
        setError('Jumlah harus lebih dari 0');
        return;
      }

      await createTransaction(userId, {
        type,
        amount: parseFloat(amount),
        description: description || `Transaksi ${type === 'income' ? 'Pemasukan' : 'Pengeluaran'}`,
        category_id: categoryId || undefined,
        date,
        user_id: userId,
      });

      router.push('/dashboard/transactions');
      router.refresh();
    } catch (err) {
      console.error('Error creating transaction:', err);
      setError('Gagal membuat transaksi. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const incomeCategories = categories.filter((c) => c.type === 'income');

  return (
    <div className="flex-1 bg-background">
      <div className="border-b border-border">
        <div className="p-8">
          <h1 className="text-3xl font-bold">Catat Transaksi Baru</h1>
          <p className="text-muted-foreground mt-2">
            Tambahkan transaksi pemasukan atau pengeluaran untuk bisnis Anda
          </p>
        </div>
      </div>

      <div className="p-8 max-w-2xl">
        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
              </div>
            )}

            {/* Transaction Type Selection */}
            <FieldGroup>
              <FieldLabel>Jenis Transaksi</FieldLabel>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    type === 'income'
                      ? 'border-green-500 bg-green-50 dark:bg-green-950'
                      : 'border-border hover:border-muted-foreground'
                  }`}
                >
                  <div className="flex items-center gap-2 justify-center">
                    <ArrowDownLeft
                      className={`w-5 h-5 ${
                        type === 'income'
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-muted-foreground'
                      }`}
                    />
                    <span
                      className={`font-medium ${
                        type === 'income'
                          ? 'text-green-600 dark:text-green-400'
                          : ''
                      }`}
                    >
                      Pemasukan
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    type === 'expense'
                      ? 'border-red-500 bg-red-50 dark:bg-red-950'
                      : 'border-border hover:border-muted-foreground'
                  }`}
                >
                  <div className="flex items-center gap-2 justify-center">
                    <ArrowUpRight
                      className={`w-5 h-5 ${
                        type === 'expense'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-muted-foreground'
                      }`}
                    />
                    <span
                      className={`font-medium ${
                        type === 'expense'
                          ? 'text-red-600 dark:text-red-400'
                          : ''
                      }`}
                    >
                      Pengeluaran
                    </span>
                  </div>
                </button>
              </div>
            </FieldGroup>

            {/* Amount */}
            <FieldGroup>
              <FieldLabel>Jumlah (Rp)</FieldLabel>
              <Field>
                <Input
                  type="number"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  disabled={loading}
                  min="0"
                  step="1000"
                />
              </Field>
            </FieldGroup>

            {/* Description */}
            <FieldGroup>
              <FieldLabel>Deskripsi</FieldLabel>
              <Field>
                <Input
                  type="text"
                  placeholder={`Contoh: Penjualan ke Customer A atau Beli bahan baku`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={loading}
                />
              </Field>
            </FieldGroup>

            {/* Category */}
            <FieldGroup>
              <FieldLabel>Kategori</FieldLabel>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={loading}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background"
              >
                <option value="">-- Pilih Kategori --</option>
                {type === 'income' && incomeCategories.length > 0 && (
                  <optgroup label="Pemasukan">
                    {incomeCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                {type === 'expense' && expenseCategories.length > 0 && (
                  <optgroup label="Pengeluaran">
                    {expenseCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </FieldGroup>

            {/* Date */}
            <FieldGroup>
              <FieldLabel>Tanggal</FieldLabel>
              <Field>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  disabled={loading}
                />
              </Field>
            </FieldGroup>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  'Simpan Transaksi'
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => router.back()}
              >
                Batal
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
