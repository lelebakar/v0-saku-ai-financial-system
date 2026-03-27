'use client';

import { Card } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="flex-1 bg-background">
      <div className="border-b border-border">
        <div className="p-8">
          <h1 className="text-3xl font-bold">Analisis Keuangan</h1>
          <p className="text-muted-foreground mt-2">
            Lihat analytics mendalam tentang kesehatan bisnis Anda
          </p>
        </div>
      </div>

      <div className="p-8">
        <Card className="p-12 text-center">
          <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Fitur Coming Soon</h3>
          <p className="text-muted-foreground mb-6">
            Analisis mendalam dengan visualisasi chart dan trend analysis sedang
            dalam pengembangan
          </p>
        </Card>
      </div>
    </div>
  );
}
