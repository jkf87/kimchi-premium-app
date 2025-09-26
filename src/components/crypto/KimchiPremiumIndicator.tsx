'use client';

import { IKimchiPremium } from '@/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus, ArrowUp, ArrowDown } from 'lucide-react';
import { useMemo } from 'react';

interface KimchiPremiumIndicatorProps {
  kimchiPremium: IKimchiPremium;
  loading?: boolean;
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * KimchiPremiumIndicator component displays the kimchi premium percentage
 * with color coding and trend indicators
 */
export function KimchiPremiumIndicator({
  kimchiPremium,
  loading = false,
  showDetails = false,
  size = 'md',
  className
}: KimchiPremiumIndicatorProps) {
  const premiumData = useMemo(() => {
    const percentage = kimchiPremium.premium_percentage;
    const isPositive = percentage > 0;
    const isNeutral = Math.abs(percentage) < 0.01; // Less than 0.01% is considered neutral

    // Determine severity based on premium percentage
    const getSeverity = () => {
      const abs = Math.abs(percentage);
      if (abs < 1) return 'low';
      if (abs < 3) return 'medium';
      if (abs < 5) return 'high';
      return 'extreme';
    };

    const severity = getSeverity();

    return {
      percentage,
      isPositive,
      isNeutral,
      severity,
      direction: isPositive ? 'premium' : 'discount',
      Icon: isNeutral ? Minus : isPositive ? TrendingUp : TrendingDown,
      TrendIcon: isPositive ? ArrowUp : ArrowDown
    };
  }, [kimchiPremium.premium_percentage]);

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'text-xs px-2 py-0.5';
      case 'lg':
        return 'text-base px-4 py-2';
      default:
        return 'text-sm px-3 py-1';
    }
  };

  const getColorClasses = () => {
    if (loading) return 'bg-muted text-muted-foreground';

    if (premiumData.isNeutral) {
      return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700';
    }

    const baseClasses = premiumData.isPositive
      ? 'border-red-200 dark:border-red-800'
      : 'border-blue-200 dark:border-blue-800';

    switch (premiumData.severity) {
      case 'low':
        return premiumData.isPositive
          ? `bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300 ${baseClasses}`
          : `bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300 ${baseClasses}`;
      case 'medium':
        return premiumData.isPositive
          ? `bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-200 ${baseClasses}`
          : `bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-200 ${baseClasses}`;
      case 'high':
        return premiumData.isPositive
          ? `bg-red-200 text-red-900 dark:bg-red-950/70 dark:text-red-100 ${baseClasses}`
          : `bg-blue-200 text-blue-900 dark:bg-blue-950/70 dark:text-blue-100 ${baseClasses}`;
      case 'extreme':
        return premiumData.isPositive
          ? `bg-red-300 text-red-950 dark:bg-red-950 dark:text-red-100 border-red-400 dark:border-red-600`
          : `bg-blue-300 text-blue-950 dark:bg-blue-950 dark:text-blue-100 border-blue-400 dark:border-blue-600`;
      default:
        return baseClasses;
    }
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  const formatPrice = (price: number, currency: 'USD' | 'KRW') => {
    if (currency === 'USD') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 6,
      }).format(price);
    } else {
      return new Intl.NumberFormat('ko-KR', {
        style: 'currency',
        currency: 'KRW',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(price);
    }
  };

  const getSeverityText = () => {
    switch (premiumData.severity) {
      case 'low':
        return 'Low';
      case 'medium':
        return 'Medium';
      case 'high':
        return 'High';
      case 'extreme':
        return 'Extreme';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <div className={cn(
          "animate-pulse bg-muted rounded-full h-6",
          size === 'sm' ? 'w-16' : size === 'lg' ? 'w-24' : 'w-20'
        )} />
        {showDetails && (
          <div className="animate-pulse bg-muted rounded h-4 w-32" />
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Badge
        variant="outline"
        className={cn(
          "flex items-center gap-1 font-semibold transition-all duration-200",
          getSizeClasses(),
          getColorClasses(),
          !premiumData.isNeutral && "animate-pulse"
        )}
      >
        <premiumData.Icon className={cn(
          size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
        )} />
        {formatPercentage(premiumData.percentage)}
        {premiumData.severity === 'extreme' && (
          <span className="ml-1 text-xs font-bold">!</span>
        )}
      </Badge>

      {showDetails && (
        <div className="flex flex-col text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <premiumData.TrendIcon className="h-3 w-3" />
            <span className="font-medium">
              {premiumData.direction === 'premium' ? 'Premium' : 'Discount'}
            </span>
            <span className={cn(
              "font-semibold",
              premiumData.severity === 'extreme' ? 'text-red-600 dark:text-red-400' : ''
            )}>
              ({getSeverityText()})
            </span>
          </div>

          <div className="text-xs space-y-0.5 mt-1">
            <div>Binance: {formatPrice(kimchiPremium.binance_price_usd, 'USD')}</div>
            <div>Upbit: {formatPrice(kimchiPremium.upbit_price_krw, 'KRW')}
              ({formatPrice(kimchiPremium.upbit_price_usd, 'USD')})
            </div>
            <div className="text-muted-foreground">
              Rate: {kimchiPremium.exchange_rate.toFixed(2)} KRW/USD
            </div>
          </div>
        </div>
      )}

      {/* Tooltip indicator for extreme values */}
      {premiumData.severity === 'extreme' && !showDetails && (
        <div className="relative group">
          <div className="h-2 w-2 bg-yellow-400 rounded-full animate-pulse" />
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 text-xs bg-gray-900 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
            Extreme {premiumData.direction}!
          </div>
        </div>
      )}
    </div>
  );
}

export default KimchiPremiumIndicator;