import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 px-4">
      <Card className="w-full max-w-md">
        <div className="p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-600 dark:text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Verifikasi Gagal</h2>
          <p className="text-muted-foreground mb-6">
            Tautan verifikasi mungkin sudah kadaluarsa atau tidak valid. Silakan coba daftar ulang.
          </p>
          <Button asChild>
            <Link href="/signup">Kembali ke Pendaftaran</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
