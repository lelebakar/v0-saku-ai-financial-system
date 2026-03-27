'use client';

import { Card } from '@/components/ui/card';
import { Settings } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="flex-1 bg-background">
      <div className="border-b border-border">
        <div className="p-8">
          <h1 className="text-3xl font-bold">Pengaturan</h1>
          <p className="text-muted-foreground mt-2">
            Kelola profil, perusahaan, dan preferensi Anda
          </p>
        </div>
      </div>

      <div className="p-8">
        <Card className="p-12 text-center">
          <Settings className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Pengaturan</h3>
          <p className="text-muted-foreground mb-6">
            Halaman pengaturan sedang dalam pengembangan
          </p>
        </Card>
      </div>
    </div>
  );
}
