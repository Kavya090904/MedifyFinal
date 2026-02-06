import { cn } from '@/lib/utils';
import { formatCurrency } from '@/data/mockData';
import { Wallet, TrendingDown, AlertTriangle } from 'lucide-react';

interface BalanceCardProps {
  totalBudget: number;
  usedAmount: number;
  className?: string;
}

export function BalanceCard({ totalBudget, usedAmount, className }: BalanceCardProps) {
  const remainingBalance = totalBudget - usedAmount;
  const usagePercentage = (usedAmount / totalBudget) * 100;
  const isLowBalance = remainingBalance < totalBudget * 0.2;
  const isExhausted = remainingBalance <= 0;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl p-6',
        'bg-gradient-to-br from-primary to-primary-dark text-primary-foreground',
        'shadow-lg',
        className
      )}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/20" />
        <div className="absolute -left-4 -bottom-4 w-24 h-24 rounded-full bg-white/10" />
      </div>

      <div className="relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-sm font-medium text-primary-foreground/80">
              Yearly Medical Balance
            </p>
            <h2 className="text-3xl font-bold mt-1">
              {formatCurrency(remainingBalance)}
            </h2>
          </div>
          <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-primary-foreground/80">Used</span>
            <span className="font-medium">{formatCurrency(usedAmount)} / {formatCurrency(totalBudget)}</span>
          </div>
          <div className="h-3 rounded-full bg-white/20 overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                isExhausted ? 'bg-emergency' : isLowBalance ? 'bg-warning' : 'bg-white'
              )}
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Status Message */}
        <div className="flex items-center gap-2 text-sm">
          {isExhausted ? (
            <>
              <AlertTriangle className="w-4 h-4 text-emergency" />
              <span className="text-emergency font-medium">Balance exhausted</span>
            </>
          ) : isLowBalance ? (
            <>
              <TrendingDown className="w-4 h-4 text-warning" />
              <span className="text-warning font-medium">Low balance warning</span>
            </>
          ) : (
            <>
              <span className="text-primary-foreground/80">
                {Math.round(100 - usagePercentage)}% remaining for the year
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
