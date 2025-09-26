'use client';

import { useEffect, useState } from 'react';
import { useCryptoStore, selectSelectedCurrencies, selectIsLoading, selectError } from '@/stores/crypto-store';
import { CryptoPriceCard } from '@/components/crypto/CryptoPriceCard';
import { KimchiPremiumIndicator } from '@/components/crypto/KimchiPremiumIndicator';
import { CurrencyTable } from '@/components/crypto/CurrencyTable';
import { PriceChart } from '@/components/crypto/PriceChart';
import { RefreshButton } from '@/components/crypto/RefreshButton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, TrendingUp, DollarSign, Activity } from 'lucide-react';
import type { IPriceData, IKimchiPremium } from '@/types';
import { simpleAPI } from '@/lib/simple-api';

const MAIN_CURRENCIES = ['BTC', 'ETH', 'XRP', 'SOL'];

export function MainDashboard() {
  const {
    priceData,
    kimchiPremiums,
    exchangeRate,
    updatePriceData,
    updateKimchiPremium,
    setExchangeRate,
    setLoading,
    setError,
  } = useCryptoStore();

  const selectedCurrencies = useCryptoStore(selectSelectedCurrencies);
  const isLoading = useCryptoStore(selectIsLoading);
  const error = useCryptoStore(selectError);

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Simple API calls for testing
  const calculatePremium = (binancePrice: number, upbitPrice: number, exchangeRate: number) => {
    const upbitPriceUSD = upbitPrice / exchangeRate;
    const premiumPercentage = ((upbitPriceUSD - binancePrice) / binancePrice) * 100;
    return {
      premium_percentage: premiumPercentage,
      premium_amount: upbitPriceUSD - binancePrice,
      upbit_price_usd: upbitPriceUSD
    };
  };

  const refreshData = async () => {
    try {
      setLoading(true);
      setError(null);

      // 가격 데이터 업데이트
      await Promise.all(
        MAIN_CURRENCIES.map(async (symbol) => {
          try {
            const binanceData = await simpleAPI.getBinancePrice(symbol);
            const upbitData = await simpleAPI.getUpbitPrice(symbol);

            updatePriceData(`${symbol}-binance`, binanceData);
            updatePriceData(`${symbol}-upbit`, upbitData);
          } catch (err) {
            console.error(`Failed to fetch ${symbol} data:`, err);
          }
        })
      );

      // 환율 데이터 업데이트
      const rate = await simpleAPI.getExchangeRate();
      setExchangeRate(rate);

      // 김치 프리미엄 계산
      MAIN_CURRENCIES.forEach((symbol) => {
        const binancePrice = priceData.get(`${symbol}-binance`);
        const upbitPrice = priceData.get(`${symbol}-upbit`);

        if (binancePrice && upbitPrice && rate) {
          const premium = calculatePremium(
            binancePrice.price,
            upbitPrice.price,
            rate.usd_to_krw
          );

          const kimchiPremium: IKimchiPremium = {
            symbol,
            binance_price_usd: binancePrice.price,
            upbit_price_krw: upbitPrice.price,
            upbit_price_usd: premium.upbit_price_usd,
            premium_amount: premium.premium_amount,
            premium_percentage: premium.premium_percentage,
            exchange_rate: rate.usd_to_krw,
            timestamp: new Date(),
          };

          updateKimchiPremium(symbol, kimchiPremium);
        }
      });

      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to refresh data:', err);
      setError({
        message: 'Failed to fetch data',
        code: 'FETCH_ERROR',
        timestamp: new Date(),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 10000); // 10초마다 업데이트 (더 실시간)
    return () => clearInterval(interval);
  }, []);

  // 김치 프리미엄 요약 통계
  const premiumStats = MAIN_CURRENCIES.reduce((acc, symbol) => {
    const premium = kimchiPremiums.get(symbol);
    if (premium) {
      acc.totalPremium += premium.premium_percentage;
      acc.count++;
      if (premium.premium_percentage > acc.maxPremium) {
        acc.maxPremium = premium.premium_percentage;
        acc.maxPremiumSymbol = symbol;
      }
    }
    return acc;
  }, { totalPremium: 0, count: 0, maxPremium: 0, maxPremiumSymbol: '' });

  const averagePremium = premiumStats.count > 0 ? premiumStats.totalPremium / premiumStats.count : 0;

  if (error) {
    return (
      <Alert className="mb-6">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error.message}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* 헤더 섹션 */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">암호화폐 김치 프리미엄 대시보드</h1>
          <p className="text-muted-foreground">
            실시간 암호화폐 가격과 김치 프리미엄 정보
          </p>
        </div>
        <RefreshButton onRefresh={refreshData} isLoading={isLoading} />
      </div>

      {/* 김치 프리미엄 요약 카드 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              평균 김프
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {averagePremium.toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground">
              주요 4개 코인 평균
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              최고 김프
            </CardTitle>
            <Badge variant="secondary" className="h-4 px-2">
              {premiumStats.maxPremiumSymbol}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {premiumStats.maxPremium.toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground">
              가장 높은 프리미엄
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              환율
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {exchangeRate ? `₩${exchangeRate.usd_to_krw.toLocaleString()}` : 'Loading...'}
            </div>
            <p className="text-xs text-muted-foreground">
              USD/KRW
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              마지막 업데이트
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {lastUpdated ? lastUpdated.toLocaleTimeString() : '--:--'}
            </div>
            <p className="text-xs text-muted-foreground">
              실시간 업데이트
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 주요 코인 실시간 가격 카드 */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">주요 코인 실시간 가격</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {MAIN_CURRENCIES.map((symbol) => {
            const binancePrice = priceData.get(`${symbol}-binance`);
            const upbitPrice = priceData.get(`${symbol}-upbit`);
            const premium = kimchiPremiums.get(symbol);

            if (isLoading && !binancePrice && !upbitPrice) {
              return (
                <Card key={symbol}>
                  <CardHeader>
                    <Skeleton className="h-4 w-[100px]" />
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Skeleton className="h-8 w-[120px]" />
                    <Skeleton className="h-4 w-[80px]" />
                  </CardContent>
                </Card>
              );
            }

            return (
              <CryptoPriceCard
                key={symbol}
                symbol={symbol}
                binancePrice={binancePrice}
                upbitPrice={upbitPrice}
                kimchiPremium={premium}
              />
            );
          })}
        </div>
      </section>

      {/* 김치 프리미엄 Top 10 테이블 */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">김치 프리미엄 랭킹</h2>
        <Card>
          <CardHeader>
            <CardTitle>Top 김프 코인</CardTitle>
            <CardDescription>
              현재 김치 프리미엄이 높은 순서로 정렬된 코인 목록
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CurrencyTable
              currencies={MAIN_CURRENCIES.map(symbol => {
                const binanceData = priceData[`${symbol}-binance`];
                const upbitData = priceData[`${symbol}-upbit`];
                return {
                  symbol,
                  name: symbol, // 이름이 같다고 가정
                  price_usd: binanceData?.price || 0,
                  price_krw: upbitData?.price || 0,
                  volume_24h: binanceData?.volume || 0,
                  change_24h: binanceData?.change_24h || 0,
                  last_updated: binanceData?.timestamp || new Date(),
                };
              })}
              kimchiPremiums={kimchiPremiums}
            />
          </CardContent>
        </Card>
      </section>

      {/* 24시간 변동률 차트 */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">24시간 변동률</h2>
        <Card>
          <CardHeader>
            <CardTitle>가격 변동 추이</CardTitle>
            <CardDescription>
              주요 코인들의 24시간 가격 변동 현황
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PriceChart
              symbol="BTC"
              priceData={Array.from(priceData.values()).filter(p => p?.symbol?.includes('BTC'))}
              premiumData={Array.from(kimchiPremiums.values()).filter(kp => kp && kp.symbol === 'BTC')}
            />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}