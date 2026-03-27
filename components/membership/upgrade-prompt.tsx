import { AlertCircle, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

interface UpgradePromptProps {
  feature: string;
  plan?: 'free' | 'premium';
}

export function UpgradePrompt({
  feature,
  plan = 'free',
}: UpgradePromptProps) {
  if (plan === 'premium') {
    return null;
  }

  return (
    <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-blue-200 dark:border-blue-800">
      <div className="flex items-start gap-3">
        <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-blue-900 dark:text-blue-100 text-sm">
            Fitur Premium
          </h4>
          <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
            {feature} hanya tersedia di Premium Plan. Upgrade sekarang untuk
            unlock fitur ini dan dapatkan AI Insights plus Advanced Analytics.
          </p>
          <Button asChild size="sm" className="mt-3">
            <Link href="/upgrade">Upgrade ke Premium</Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function FeatureLockedMessage({ feature }: { feature: string }) {
  return (
    <div className="flex items-center justify-center min-h-96 bg-muted/30 rounded-lg border-2 border-dashed border-border">
      <div className="text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="font-semibold text-lg mb-2">{feature} Terkunci</h3>
        <p className="text-muted-foreground mb-6 max-w-sm">
          Fitur ini hanya tersedia untuk member Premium. Upgrade sekarang untuk
          menggunakan semua fitur SAKU.
        </p>
        <Button asChild>
          <Link href="/upgrade">Lihat Paket Premium</Link>
        </Button>
      </div>
    </div>
  );
}
