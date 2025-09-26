'use client';

import { ICryptoCurrency, IPriceData, IKimchiPremium } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CryptoPriceCardProps {
  symbol: string;
  binancePrice?: IPriceData;
  upbitPrice?: IPriceData;
  kimchiPremium?: IKimchiPremium;
  loading?: boolean;
  onClick?: (symbol: string) => void;
  className?: string;
}

/**
 * CryptoPriceCard component displays individual cryptocurrency information
 * including name, symbol, current price, 24h change, and volume
 */
export function CryptoPriceCard({
  symbol,
  binancePrice,
  upbitPrice,
  kimchiPremium,
  loading = false,
  onClick,
  className
}: CryptoPriceCardProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const change24h = binancePrice?.change_24h || 0;
  const isPositiveChange = change24h >= 0;
  const changeColor = isPositiveChange ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  const TrendIcon = isPositiveChange ? TrendingUp : TrendingDown;

  const formatPrice = (price: number, currency: 'USD' | 'KRW') => {
    if (currency === 'USD') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: price < 1 ? 6 : 2,
        maximumFractionDigits: price < 1 ? 6 : 2,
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

  const formatVolume = (volume: number) => {
    if (volume >= 1e9) {
      return `$${(volume / 1e9).toFixed(2)}B`;
    } else if (volume >= 1e6) {
      return `$${(volume / 1e6).toFixed(2)}M`;
    } else if (volume >= 1e3) {
      return `$${(volume / 1e3).toFixed(2)}K`;
    }
    return `$${volume.toFixed(2)}`;
  };

  const formatChangePercentage = (change: number) => {
    return `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
  };

  const handleClick = () => {
    if (onClick && !loading) {
      onClick(symbol);
    }
  };

  return (
    <Card
      className={cn(
        "transition-all duration-200 hover:shadow-md",
        onClick && !loading && "cursor-pointer hover:shadow-lg",
        loading && "opacity-75 pointer-events-none",
        className
      )}
      onClick={handleClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex flex-col space-y-1">
            <CardTitle className="text-lg font-semibold">
              {symbol}
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {symbol}
            </CardDescription>
          </div>
          <Badge
            variant={isPositiveChange ? "default" : "destructive"}
            className={cn(
              "flex items-center gap-1",
              isPositiveChange && "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
            )}
          >
            <TrendIcon className="h-3 w-3" />
            {formatChangePercentage(change24h)}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {/* Price Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">USD Price</p>
              <p className="text-lg font-bold">
                {loading ? (
                  <span className="animate-pulse bg-muted rounded h-6 w-20 block"></span>
                ) : (
                  formatPrice(binancePrice?.price || 0, 'USD')
                )}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">KRW Price</p>
              <p className="text-lg font-bold">
                {loading ? (
                  <span className="animate-pulse bg-muted rounded h-6 w-24 block"></span>
                ) : (
                  formatPrice(upbitPrice?.price || 0, 'KRW')
                )}
              </p>
            </div>
          </div>

          {/* 24h Change and Volume */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border/50">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">24h Change</p>
              <p className={cn("text-sm font-semibold flex items-center gap-1", changeColor)}>
                {loading ? (
                  <span className="animate-pulse bg-muted rounded h-4 w-16 block"></span>
                ) : (
                  <>
                    <TrendIcon className="h-3 w-3" />
                    {formatChangePercentage(change24h)}
                  </>
                )}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">24h Volume</p>
              <p className="text-sm font-semibold">
                {loading ? (
                  <span className="animate-pulse bg-muted rounded h-4 w-16 block"></span>
                ) : (
                  formatVolume(binancePrice?.volume || 0)
                )}
              </p>
            </div>
          </div>

          {/* Last Updated */}
          <div className="pt-2 border-t border-border/50">
            <p className="text-xs text-muted-foreground">
              Last updated: {loading ? (
                <span className="animate-pulse bg-muted rounded h-3 w-20 inline-block ml-1"></span>
              ) : !isMounted ? (
                '--:--:--'
              ) : (
                new Date(binancePrice?.timestamp || Date.now()).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })
              )}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default CryptoPriceCard;