import { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/lib/format';

interface KPICardProps {
  label: string;
  value: string | number;
  suffix?: string;
  change?: number;
  icon?: ReactNode;
  color?: string;
  textColor?: string;
}

export function KPICard({
  label,
  value,
  suffix = ' Rp',
  change = 0,
  icon,
  color = 'bg-blue-100 dark:bg-blue-950',
  textColor = 'text-blue-700 dark:text-blue-300',
}: KPICardProps) {
  const isPositive = change >= 0;
  const formattedValue =
    typeof value === 'number' && suffix === ' Rp'
      ? formatCurrency(value)
      : value;

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold mt-2">
            {suffix}{' '}
            {typeof formattedValue === 'number'
              ? formattedValue.toLocaleString('id-ID')
              : formattedValue}
          </p>
          {change !== 0 && (
            <p className="text-xs mt-3 flex items-center gap-1">
              {isPositive ? (
                <>
                  <TrendingUp className="w-3 h-3 text-green-600 dark:text-green-400" />
                  <span className="text-green-600 dark:text-green-400">
                    +{change}%
                  </span>
                </>
              ) : (
                <>
                  <TrendingDown className="w-3 h-3 text-red-600 dark:text-red-400" />
                  <span className="text-red-600 dark:text-red-400">
                    {change}%
                  </span>
                </>
              )}
              <span className="text-muted-foreground">dari bulan lalu</span>
            </p>
          )}
        </div>
        {icon && (
          <div className={`${color} ${textColor} p-3 rounded-lg`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
