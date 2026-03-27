import { PlanType, Subscription } from '@/lib/types';

export const PLAN_FEATURES = {
  free: {
    name: 'Plan Gratis',
    price: 0,
    currency: 'IDR',
    features: [
      'Transaksi unlimited',
      'Dashboard basic',
      'Kategori custom',
      '30 hari history',
      'Export CSV (limited)',
    ],
    limitations: [
      'Tidak ada AI Insights',
      'Tidak ada Advanced Analytics',
      'Laporan basic only',
      'Max 10 laporan/bulan',
    ],
  },
  premium: {
    name: 'Plan Premium',
    price: 99000, // IDR per month
    currency: 'IDR',
    features: [
      'Semua fitur Free',
      'AI Insights unlimited',
      'Advanced Analytics',
      'Unlimited history',
      'Export CSV/PDF/Excel',
      'Email reports',
      'Priority support',
      'Custom branding',
    ],
    limitations: [],
  },
};

export const FEATURE_ACCESS = {
  ai_insights: {
    free: false,
    premium: true,
  },
  advanced_analytics: {
    free: false,
    premium: true,
  },
  pdf_export: {
    free: false,
    premium: true,
  },
  email_reports: {
    free: false,
    premium: true,
  },
  priority_support: {
    free: false,
    premium: true,
  },
  unlimited_history: {
    free: false,
    premium: true,
  },
};

export function canAccessFeature(
  plan: PlanType,
  feature: keyof typeof FEATURE_ACCESS
): boolean {
  return FEATURE_ACCESS[feature][plan] ?? false;
}

export function isSubscriptionActive(subscription: Subscription): boolean {
  if (subscription.status !== 'active') {
    return false;
  }

  if (subscription.expired_at) {
    const expiryDate = new Date(subscription.expired_at);
    return expiryDate > new Date();
  }

  return true;
}

export function getDaysUntilExpiry(subscription: Subscription): number | null {
  if (!subscription.expired_at) {
    return null; // Free plan or lifetime
  }

  const expiryDate = new Date(subscription.expired_at);
  const today = new Date();
  const diffTime = expiryDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays > 0 ? diffDays : 0;
}

export function formatPlanPrice(plan: PlanType): string {
  const planInfo = PLAN_FEATURES[plan];
  if (planInfo.price === 0) {
    return 'Gratis';
  }
  return `Rp ${planInfo.price.toLocaleString('id-ID')}/bulan`;
}

export function getUpgradeMessage(plan: PlanType): string {
  if (plan === 'premium') {
    return 'Anda sudah menggunakan Premium';
  }

  return `Upgrade ke Premium untuk unlock AI Insights dan Advanced Analytics.`;
}

export function calculateSubscriptionRenewalDate(
  startDate: Date,
  durationMonths = 1
): Date {
  const renewalDate = new Date(startDate);
  renewalDate.setMonth(renewalDate.getMonth() + durationMonths);
  return renewalDate;
}
