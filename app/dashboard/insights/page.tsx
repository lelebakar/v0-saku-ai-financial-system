'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-client';
import { getInsights, getUnreadInsights, markInsightAsRead } from '@/lib/db';
import { generateBusinessInsights } from '@/app/actions/generate-insights';
import { getPlanType } from '@/lib/db';
import { Insight, PlanType } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UpgradePrompt, FeatureLockedMessage } from '@/components/membership/upgrade-prompt';
import {
  Zap,
  AlertCircle,
  AlertTriangle,
  TrendingUp,
  Loader2,
} from 'lucide-react';

export default function InsightsPage() {
  const router = useRouter();
  const supabase = createClient();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [planType, setPlanType] = useState<PlanType>('free');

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

        // Check plan
        const plan = await getPlanType(user.id);
        setPlanType(plan);

        // Load insights
        const insightsData = await getInsights(user.id, 20);
        setInsights(insightsData);
      } catch (err) {
        console.error('Error loading insights:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [router, supabase]);

  async function handleGenerateInsights() {
    if (!userId) return;

    setGenerating(true);
    try {
      const newInsights = await generateBusinessInsights(userId);
      setInsights((prev) => [...newInsights, ...prev]);
    } catch (err) {
      console.error('Error generating insights:', err);
    } finally {
      setGenerating(false);
    }
  }

  async function handleMarkAsRead(insightId: string) {
    try {
      await markInsightAsRead(insightId);
      setInsights((prev) =>
        prev.map((i) => (i.id === insightId ? { ...i, is_read: true } : i))
      );
    } catch (err) {
      console.error('Error marking insight as read:', err);
    }
  }

  if (planType === 'free') {
    return (
      <div className="flex-1 bg-background">
        <div className="border-b border-border">
          <div className="p-8">
            <h1 className="text-3xl font-bold">Insights AI</h1>
            <p className="text-muted-foreground mt-2">
              Dapatkan rekomendasi dan insights otomatis tentang bisnis Anda
            </p>
          </div>
        </div>

        <div className="p-8">
          <UpgradePrompt feature="AI Insights" plan={planType} />
          <div className="mt-8">
            <FeatureLockedMessage feature="AI Insights & Rekomendasi" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-background">
      <div className="border-b border-border">
        <div className="p-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Insights AI</h1>
            <p className="text-muted-foreground mt-2">
              Dapatkan rekomendasi dan insights otomatis tentang bisnis Anda
            </p>
          </div>
          <Button onClick={handleGenerateInsights} disabled={generating}>
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Menganalisis...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Generate Insights
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="p-8">
        {loading ? (
          <Card className="p-8 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mx-auto" />
            <p className="text-muted-foreground mt-4">Loading insights...</p>
          </Card>
        ) : insights.length === 0 ? (
          <Card className="p-12 text-center">
            <Zap className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Belum ada insights</h3>
            <p className="text-muted-foreground mb-6">
              Klik tombol "Generate Insights" di atas untuk menganalisis bisnis
              Anda dengan AI
            </p>
            <Button onClick={handleGenerateInsights}>
              <Zap className="w-4 h-4 mr-2" />
              Generate Insights Pertama
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {insights.map((insight) => (
              <Card
                key={insight.id}
                className={`p-6 cursor-pointer transition-all hover:shadow-md ${
                  !insight.is_read
                    ? 'border-primary/50 bg-primary/5'
                    : ''
                }`}
                onClick={() => handleMarkAsRead(insight.id)}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div
                    className={`p-3 rounded-lg flex-shrink-0 ${
                      insight.severity === 'critical'
                        ? 'bg-red-100 dark:bg-red-950'
                        : insight.severity === 'warning'
                          ? 'bg-yellow-100 dark:bg-yellow-950'
                          : 'bg-blue-100 dark:bg-blue-950'
                    }`}
                  >
                    {insight.severity === 'critical' ? (
                      <AlertTriangle
                        className={`w-6 h-6 ${
                          insight.severity === 'critical'
                            ? 'text-red-600 dark:text-red-400'
                            : insight.severity === 'warning'
                              ? 'text-yellow-600 dark:text-yellow-400'
                              : 'text-blue-600 dark:text-blue-400'
                        }`}
                      />
                    ) : insight.severity === 'warning' ? (
                      <AlertCircle
                        className={`w-6 h-6 ${
                          insight.severity === 'critical'
                            ? 'text-red-600 dark:text-red-400'
                            : insight.severity === 'warning'
                              ? 'text-yellow-600 dark:text-yellow-400'
                              : 'text-blue-600 dark:text-blue-400'
                        }`}
                      />
                    ) : (
                      <TrendingUp
                        className={`w-6 h-6 ${
                          insight.severity === 'critical'
                            ? 'text-red-600 dark:text-red-400'
                            : insight.severity === 'warning'
                              ? 'text-yellow-600 dark:text-yellow-400'
                              : 'text-blue-600 dark:text-blue-400'
                        }`}
                      />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-lg">{insight.title}</h3>
                        <p className="text-muted-foreground text-sm mt-1">
                          {new Date(insight.created_at).toLocaleDateString(
                            'id-ID'
                          )}
                        </p>
                      </div>
                      {!insight.is_read && (
                        <div className="w-3 h-3 bg-primary rounded-full flex-shrink-0 mt-2"></div>
                      )}
                    </div>

                    <p className="mt-3 text-sm">{insight.description}</p>

                    {insight.recommendation && (
                      <div className="mt-4 p-3 bg-muted/50 rounded-lg border border-border">
                        <p className="text-sm font-semibold mb-1">
                          Rekomendasi:
                        </p>
                        <p className="text-sm">{insight.recommendation}</p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
