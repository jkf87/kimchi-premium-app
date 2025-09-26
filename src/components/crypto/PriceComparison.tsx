"use client";

import React, { useMemo } from 'react';
import { IKimchiPremium } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, TrendingDown, ArrowRightLeft, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PriceComparisonProps {
  kimchiPremiums: IKimchiPremium[];
  symbol?: string;
  isLoading?: boolean;
  className?: string;
  showDetails?: boolean;
  highlightThreshold?: number; // Premium percentage threshold to highlight
}

interface ComparisonData extends IKimchiPremium {
  isHighlighted: boolean;
  profitPotential: number;
}

const PriceComparison: React.FC<PriceComparisonProps> = ({
  kimchiPremiums,
  symbol,
  isLoading = false,
  className,
  showDetails = true,
  highlightThreshold = 2.0, // 2% 이상 프리미엄 시 하이라이트
}) => {
  // Filter by symbol if provided, otherwise show all
  const filteredPremiums = useMemo(() => {
    if (!symbol) return kimchiPremiums;
    return kimchiPremiums.filter(kp => kp.symbol === symbol);
  }, [kimchiPremiums, symbol]);

  // Enrich data with highlight and profit calculation
  const comparisonData = useMemo((): ComparisonData[] => {
    return filteredPremiums.map(premium => ({
      ...premium,
      isHighlighted: Math.abs(premium.premium_percentage) >= highlightThreshold,
      profitPotential: Math.abs(premium.premium_amount),
    }));
  }, [filteredPremiums, highlightThreshold]);

  // Sort by premium percentage (highest first for arbitrage opportunities)
  const sortedData = useMemo(() => {
    return [...comparisonData].sort((a, b) => b.premium_percentage - a.premium_percentage);
  }, [comparisonData]);

  // Summary statistics
  const stats = useMemo(() => {
    if (comparisonData.length === 0) return null;

    const positiveCount = comparisonData.filter(d => d.premium_percentage > 0).length;
    const negativeCount = comparisonData.filter(d => d.premium_percentage < 0).length;
    const avgPremium = comparisonData.reduce((sum, d) => sum + d.premium_percentage, 0) / comparisonData.length;
    const maxPremium = Math.max(...comparisonData.map(d => d.premium_percentage));
    const minPremium = Math.min(...comparisonData.map(d => d.premium_percentage));
    const totalHighlighted = comparisonData.filter(d => d.isHighlighted).length;

    return {
      totalPairs: comparisonData.length,
      positiveCount,
      negativeCount,
      avgPremium,
      maxPremium,
      minPremium,
      totalHighlighted,
    };
  }, [comparisonData]);

  const formatPrice = (price: number, currency: 'USD' | 'KRW' = 'USD') => {
    if (currency === 'USD') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 8,
      }).format(price);
    } else {
      return new Intl.NumberFormat('ko-KR', {
        style: 'currency',
        currency: 'KRW',
        maximumFractionDigits: 0,
      }).format(price);
    }
  };

  const formatPremium = (percentage: number, amount: number) => {
    const isPositive = percentage > 0;
    const isHighlight = Math.abs(percentage) >= highlightThreshold;

    return (
      <div className="flex flex-col items-end space-y-1">
        <Badge
          variant={isPositive ? "default" : "secondary"}
          className={cn(
            "text-sm font-mono",
            isHighlight && isPositive && "bg-orange-500 text-white animate-pulse",
            isHighlight && !isPositive && "bg-blue-500 text-white animate-pulse",
            !isHighlight && isPositive && "bg-green-500/10 text-green-600 hover:bg-green-500/20",
            !isHighlight && !isPositive && "bg-red-500/10 text-red-600 hover:bg-red-500/20"
          )}
        >
          {isPositive ? '+' : ''}{percentage.toFixed(2)}%
        </Badge>
        <span className={cn(
          "text-xs font-mono",
          isPositive ? "text-green-600" : "text-red-600"
        )}>
          {isPositive ? '+' : ''}{formatPrice(amount, 'USD')}
        </span>
      </div>
    );
  };

  const formatTimestamp = (timestamp: Date) => {
    return new Intl.DateTimeFormat('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(timestamp);
  };

  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted animate-pulse rounded" />
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="h-8 bg-muted animate-pulse rounded" />
                <div className="h-6 bg-muted/70 animate-pulse rounded" />
                <div className="h-4 bg-muted/50 animate-pulse rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (comparisonData.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center space-y-2">
            <ArrowRightLeft className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">비교할 가격 데이터가 없습니다</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Summary Statistics */}
      {showDetails && stats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ArrowRightLeft className="h-5 w-5" />
              <span>김치프리미엄 현황</span>
              {stats.totalHighlighted > 0 && (
                <Badge variant="outline" className="bg-orange-500/10 text-orange-600">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {stats.totalHighlighted}개 주목
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {stats.positiveCount}
                </div>
                <div className="text-xs text-muted-foreground">프리미엄</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {stats.negativeCount}
                </div>
                <div className="text-xs text-muted-foreground">디스카운트</div>
              </div>
              <div className="text-center">
                <div className={cn(
                  "text-2xl font-bold",
                  stats.avgPremium > 0 ? "text-green-600" : "text-red-600"
                )}>
                  {stats.avgPremium > 0 ? '+' : ''}{stats.avgPremium.toFixed(2)}%
                </div>
                <div className="text-xs text-muted-foreground">평균</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {stats.maxPremium.toFixed(2)}%
                </div>
                <div className="text-xs text-muted-foreground">최대 프리미엄</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Price Comparison Cards */}
      <Tabs defaultValue="grid" className="w-full">
        <TabsList>
          <TabsTrigger value="grid">카드 보기</TabsTrigger>
          <TabsTrigger value="list">목록 보기</TabsTrigger>
        </TabsList>

        <TabsContent value="grid" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedData.map((data) => (
              <Card
                key={data.symbol}
                className={cn(
                  "relative transition-all duration-200 hover:shadow-md",
                  data.isHighlighted && "ring-2 ring-orange-500/50 shadow-lg"
                )}
              >
                {data.isHighlighted && (
                  <div className="absolute -top-1 -right-1">
                    <Badge variant="destructive" className="bg-orange-500">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      주목
                    </Badge>
                  </div>
                )}

                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between">
                    <span className="font-mono font-bold">{data.symbol}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatTimestamp(data.timestamp)}
                    </span>
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Exchange Prices */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-2 bg-blue-50 dark:bg-blue-950/20 rounded">
                      <div className="text-xs font-medium text-blue-600 mb-1">Binance</div>
                      <div className="font-mono text-sm">
                        {formatPrice(data.binance_price_usd, 'USD')}
                      </div>
                    </div>
                    <div className="text-center p-2 bg-green-50 dark:bg-green-950/20 rounded">
                      <div className="text-xs font-medium text-green-600 mb-1">Upbit</div>
                      <div className="font-mono text-sm">
                        {formatPrice(data.upbit_price_krw, 'KRW')}
                      </div>
                      <div className="font-mono text-xs text-muted-foreground">
                        ({formatPrice(data.upbit_price_usd, 'USD')})
                      </div>
                    </div>
                  </div>

                  {/* Premium Display */}
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center space-x-2">
                      {data.premium_percentage > 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      )}
                      <span className="text-sm font-medium">
                        {data.premium_percentage > 0 ? '프리미엄' : '디스카운트'}
                      </span>
                    </div>
                    {formatPremium(data.premium_percentage, data.premium_amount)}
                  </div>

                  {/* Exchange Rate */}
                  <div className="text-center text-xs text-muted-foreground border-t pt-2">
                    환율: {new Intl.NumberFormat('ko-KR').format(data.exchange_rate)} KRW/USD
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {sortedData.map((data) => (
                  <div
                    key={data.symbol}
                    className={cn(
                      "flex items-center justify-between p-4 hover:bg-muted/50 transition-colors",
                      data.isHighlighted && "bg-orange-50 dark:bg-orange-950/20 border-l-4 border-l-orange-500"
                    )}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="font-mono font-bold">{data.symbol}</div>
                      {data.isHighlighted && (
                        <Badge variant="outline" className="bg-orange-500/10 text-orange-600 text-xs">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          주목
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center space-x-6">
                      <div className="text-right">
                        <div className="font-mono text-sm">
                          {formatPrice(data.binance_price_usd, 'USD')}
                        </div>
                        <div className="text-xs text-blue-600">Binance</div>
                      </div>

                      <div className="text-right">
                        <div className="font-mono text-sm">
                          {formatPrice(data.upbit_price_krw, 'KRW')}
                        </div>
                        <div className="text-xs text-green-600">Upbit</div>
                      </div>

                      <div className="text-right">
                        {formatPremium(data.premium_percentage, data.premium_amount)}
                      </div>

                      <div className="text-xs text-muted-foreground">
                        {formatTimestamp(data.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export { PriceComparison };
export type { PriceComparisonProps };