'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-client';
import { getSubscription, updateSubscription } from '@/lib/db';
import { Subscription } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PLAN_FEATURES, isSubscriptionActive } from '@/lib/membership';
import {
  Check,
  X,
  Zap,
  AlertCircle,
  Loader2,
} from 'lucide-react';

export default function UpgradePage() {
  const router = useRouter();
  const supabase = createClient();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSubscription() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }

        setUserId(user.id);
        const sub = await getSubscription(user.id);
        setSubscription(sub);
      } catch (err) {
        console.error('Error loading subscription:', err);
      } finally {
        setLoading(false);
      }
    }

    loadSubscription();
  }, [supabase, router]);

  async function handleUpgrade() {
    if (!userId) return;

    setError(null);
    setUpgrading(true);

    try {
      // Update subscription ke premium
      // TODO: Integrate with payment provider (Stripe)
      // For now, this is a placeholder
      await updateSubscription(userId, {
        plan_type: 'premium',
        status: 'active',
        started_at: new Date().toISOString(),
        expired_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });

      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      console.error('Error upgrading:', err);
      setError('Gagal upgrade. Silakan coba lagi.');
    } finally {
      setUpgrading(false);
    }
  }

  const currentPlan = subscription?.plan_type || 'free';
  const isActive = subscription ? isSubscriptionActive(subscription) : false;

  return (
    <div className="flex-1 bg-background">
      {/* Header */}
      <div className="border-b border-border">
        <div className="p-8">
          <h1 className="text-3xl font-bold">Upgrade ke Premium</h1>
          <p className="text-muted-foreground mt-2">
            Unlock fitur premium untuk mengelola bisnis Anda lebih baik
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 max-w-6xl">
        {error && (
          <div className="mb-6 flex items-start gap-3 p-4 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Current Plan Info */}
        {subscription && !isActive && (
          <div className="mb-8 p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              Subscription Anda tidak aktif. Silakan upgrade atau hubungi support.
            </p>
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Free Plan */}
          <Card className={`p-8 relative ${currentPlan === 'free' && isActive ? 'ring-2 ring-primary' : ''}`}>
            {currentPlan === 'free' && isActive && (
              <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-semibold">
                Plan Saat Ini
              </div>
            )}
            <div className="mb-6">
              <h3 className="text-2xl font-bold mb-2">{PLAN_FEATURES.free.name}</h3>
              <p className="text-3xl font-bold text-primary">{PLAN_FEATURES.free.price === 0 ? 'Gratis' : 'Rp ' + PLAN_FEATURES.free.price.toLocaleString('id-ID')}</p>
              <p className="text-muted-foreground text-sm mt-2">Selamanya gratis untuk fitur dasar</p>
            </div>

            {/* Features */}
            <div className="space-y-3 mb-6">
              {PLAN_FEATURES.free.features.map((feature) => (
                <div key={feature} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
              {PLAN_FEATURES.free.limitations.map((limitation) => (
                <div key={limitation} className="flex items-start gap-2 opacity-60">
                  <X className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">{limitation}</span>
                </div>
              ))}
            </div>

            {currentPlan === 'free' && isActive ? (
              <Button className="w-full" variant="outline" disabled>
                Plan Saat Ini
              </Button>
            ) : (
              <Button className="w-full" variant="outline">
                Kembali ke Free
              </Button>
            )}
          </Card>

          {/* Premium Plan */}
          <Card className={`p-8 relative border-2 ${currentPlan === 'premium' && isActive ? 'ring-2 ring-primary border-primary' : 'border-border'}`}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-1 rounded-full text-xs font-semibold">
                <Zap className="w-3 h-3 inline mr-1" />
                Paling Populer
              </div>
            </div>

            {currentPlan === 'premium' && isActive && (
              <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-semibold">
                Plan Saat Ini
              </div>
            )}

            <div className="mb-6 pt-4">
              <h3 className="text-2xl font-bold mb-2">{PLAN_FEATURES.premium.name}</h3>
              <p className="text-3xl font-bold">
                Rp {PLAN_FEATURES.premium.price.toLocaleString('id-ID')}
              </p>
              <p className="text-muted-foreground text-sm mt-2">per bulan</p>
            </div>

            {/* Features */}
            <div className="space-y-3 mb-6">
              {PLAN_FEATURES.premium.features.map((feature) => (
                <div key={feature} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>

            {currentPlan === 'premium' && isActive ? (
              <Button className="w-full" disabled>
                Plan Saat Ini
              </Button>
            ) : (
              <Button
                className="w-full"
                onClick={handleUpgrade}
                disabled={upgrading}
              >
                {upgrading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Upgrade Sekarang'
                )}
              </Button>
            )}
          </Card>
        </div>

        {/* FAQ */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Pertanyaan Umum</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                q: 'Bisa cancel kapan saja?',
                a: 'Ya, Anda bisa cancel subscription kapan saja tanpa penalti.',
              },
              {
                q: 'Apakah ada trial gratis?',
                a: 'Paket Free adalah trial gratis selamanya dengan fitur dasar.',
              },
              {
                q: 'Bagaimana dengan pembayaran?',
                a: 'Kami akan segera integrate dengan berbagai metode pembayaran lokal.',
              },
              {
                q: 'Support tersedia?',
                a: 'Anggota Premium mendapat prioritas support via email dan WhatsApp.',
              },
            ].map((item, i) => (
              <div key={i} className="bg-muted/30 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">{item.q}</h4>
                <p className="text-sm text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
