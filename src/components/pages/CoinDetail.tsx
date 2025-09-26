'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCryptoStore } from '@/stores/crypto-store';
import { CryptoPriceCard } from '@/components/crypto/CryptoPriceCard';
import { PriceChart } from '@/components/crypto/PriceChart';
import { PriceComparison } from '@/components/crypto/PriceComparison';
import { KimchiPremiumIndicator } from '@/components/crypto/KimchiPremiumIndicator';
import { RefreshButton } from '@/components/crypto/RefreshButton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, TrendingUp, TrendingDown, Activity, DollarSign } from 'lucide-react';
import type { IPriceData, IKimchiPremium } from '@/types';
import { PriceDataService } from '@/services/price-data-service';
import { KimchiPremiumService } from '@/services/kimchi-premium-service';

interface CoinDetailProps {
  symbol: string;
}

export function CoinDetail({ symbol }: CoinDetailProps) {
  const router = useRouter();
  const {
    priceData,
    kimchiPremiums,
    exchangeRate,
    updatePriceData,
    updateKimchiPremium,
    setExchangeRate,
    setLoading,
    setError,
    isLoading,
    error,
  } = useCryptoStore();

  const [priceHistory, setPriceHistory] = useState<Array<{
    timestamp: Date;
    binancePrice: number;
    upbitPrice: number;
    premium: number;
  }>>([]);

  const priceDataService = new PriceDataService();
  const kimchiPremiumService = new KimchiPremiumService();

  const binancePrice = priceData.get(`${symbol}-binance`);
  const upbitPrice = priceData.get(`${symbol}-upbit`);
  const premium = kimchiPremiums.get(symbol);

  const refreshData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [binanceData, upbitData, rate] = await Promise.all([
        priceDataService.getBinancePrice(symbol),
        priceDataService.getUpbitPrice(symbol),
        priceDataService.getExchangeRate(),
      ]);

      updatePriceData(`${symbol}-binance`, binanceData);
      updatePriceData(`${symbol}-upbit`, upbitData);
      setExchangeRate(rate);

      if (rate) {
        const calculatedPremium = kimchiPremiumService.calculatePremium(
          binanceData.price,
          upbitData.price,
          rate.usd_to_krw
        );

        const kimchiPremium: IKimchiPremium = {
          symbol,
          binance_price_usd: binanceData.price,
          upbit_price_krw: upbitData.price,
          upbit_price_usd: upbitData.price / rate.usd_to_krw,
          premium_amount: calculatedPremium.amount,
          premium_percentage: calculatedPremium.percentage,
          exchange_rate: rate.usd_to_krw,
          timestamp: new Date(),
        };

        updateKimchiPremium(symbol, kimchiPremium);

        // 히스토리에 추가
        setPriceHistory(prev => [
          ...prev.slice(-23), // 최근 24개 데이터만 유지
          {
            timestamp: new Date(),
            binancePrice: binanceData.price,
            upbitPrice: upbitData.price / rate.usd_to_krw,
            premium: calculatedPremium.percentage,
          },
        ]);
      }
    } catch (err) {
      console.error(`Failed to refresh ${symbol} data:`, err);
      setError({
        message: `Failed to fetch ${symbol} data`,
        code: 'FETCH_ERROR',
        timestamp: new Date(),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 30000);
    return () => clearInterval(interval);
  }, [symbol]);

  const formatCurrency = (amount: number, currency: 'USD' | 'KRW' = 'USD') => {
    if (currency === 'KRW') {
      return `₩${amount.toLocaleString()}`;
    }
    return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`;
  };

  const getPremiumColor = (percentage: number) => {
    if (percentage > 5) return 'text-red-600';
    if (percentage > 0) return 'text-orange-600';
    return 'text-green-600';
  };

  const getPremiumIcon = (percentage: number) => {
    return percentage >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />;
  };

  if (error) {
    return (
      <Alert className="mb-6">
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            뒤로가기
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              {symbol}
              <Badge variant="outline">{symbol}</Badge>
            </h1>
            <p className="text-muted-foreground">
              실시간 가격 및 김치 프리미엄 정보
            </p>
          </div>
        </div>
        <RefreshButton onRefresh={refreshData} isLoading={isLoading} />
      </div>

      {/* 가격 요약 카드들 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Binance (USD)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {binancePrice ? formatCurrency(binancePrice.price) : 'Loading...'}
            </div>
            <p className="text-xs text-muted-foreground">
              {binancePrice?.change_24h && (
                <span className={binancePrice.change_24h >= 0 ? 'text-green-600' : 'text-red-600'}>
                  {binancePrice.change_24h >= 0 ? '+' : ''}{binancePrice.change_24h.toFixed(2)}%
                </span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upbit (KRW)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {upbitPrice ? formatCurrency(upbitPrice.price, 'KRW') : 'Loading...'}
            </div>
            <p className="text-xs text-muted-foreground">
              {upbitPrice?.change_24h && (
                <span className={upbitPrice.change_24h >= 0 ? 'text-green-600' : 'text-red-600'}>
                  {upbitPrice.change_24h >= 0 ? '+' : ''}{upbitPrice.change_24h.toFixed(2)}%
                </span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upbit (USD)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {upbitPrice && exchangeRate
                ? formatCurrency(upbitPrice.price / exchangeRate.usd_to_krw)
                : 'Loading...'}
            </div>
            <p className="text-xs text-muted-foreground">
              환율: {exchangeRate ? `₩${exchangeRate.usd_to_krw.toLocaleString()}` : '--'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">김치 프리미엄</CardTitle>
            {premium && getPremiumIcon(premium.premium_percentage)}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${premium ? getPremiumColor(premium.premium_percentage) : ''}`}>
              {premium ? `${premium.premium_percentage.toFixed(2)}%` : 'Loading...'}
            </div>
            <p className="text-xs text-muted-foreground">
              {premium && `${formatCurrency(premium.premium_amount)} 차이`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 탭 컨텐츠 */}
      <Tabs defaultValue="chart" className="space-y-4">
        <TabsList>
          <TabsTrigger value="chart">가격 차트</TabsTrigger>
          <TabsTrigger value="comparison">거래소 비교</TabsTrigger>
          <TabsTrigger value="premium">프리미엄 히스토리</TabsTrigger>
        </TabsList>

        <TabsContent value="chart">
          <Card>
            <CardHeader>
              <CardTitle>시간대별 가격 차트</CardTitle>
              <CardDescription>
                {symbol}의 시간대별 가격 변동을 보여주는 차트입니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PriceChart
                data={priceHistory.map((item, index) => ({
                  symbol: `${symbol}-${index}`,
                  binancePrice: item.binancePrice,
                  upbitPrice: item.upbitPrice,
                  change24h: 0,
                  timestamp: item.timestamp,
                }))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison">
          <Card>
            <CardHeader>
              <CardTitle>거래소별 가격 비교</CardTitle>
              <CardDescription>
                Binance와 Upbit의 {symbol} 가격을 비교합니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PriceComparison
                binancePrice={binancePrice}
                upbitPrice={upbitPrice}
                exchangeRate={exchangeRate?.usd_to_krw}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="premium">
          <Card>
            <CardHeader>
              <CardTitle>김치 프리미엄 히스토리</CardTitle>
              <CardDescription>
                최근 24시간 동안의 김치 프리미엄 변화 추이입니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {premium && (
                  <KimchiPremiumIndicator premium={premium} size="large" />
                )}

                <div className="grid gap-2">
                  <h4 className="font-medium">최근 히스토리</h4>
                  <div className="space-y-2">
                    {priceHistory.slice(-10).reverse().map((item, index) => (
                      <div key={index} className="flex justify-between items-center py-2 px-3 rounded-lg bg-muted/50">
                        <span className="text-sm text-muted-foreground">
                          {item.timestamp.toLocaleTimeString()}
                        </span>
                        <span className={`font-medium ${getPremiumColor(item.premium)}`}>
                          {item.premium.toFixed(2)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}