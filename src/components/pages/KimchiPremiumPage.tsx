'use client';

import { useEffect, useState } from 'react';
import { useCryptoStore } from '@/stores/crypto-store';
import { KimchiPremiumIndicator } from '@/components/crypto/KimchiPremiumIndicator';
import { PriceChart } from '@/components/crypto/PriceChart';
import { RefreshButton } from '@/components/crypto/RefreshButton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendingUp, TrendingDown, Calculator, Activity, Crown, Target } from 'lucide-react';
import type { IKimchiPremium } from '@/types';
import { PriceDataService } from '@/services/price-data-service';
import { KimchiPremiumService } from '@/services/kimchi-premium-service';

const ALL_CURRENCIES = ['BTC', 'ETH', 'XRP', 'SOL', 'ADA', 'DOT', 'AVAX', 'LINK', 'UNI', 'MATIC'];

export function KimchiPremiumPage() {
  const {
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

  const [premiumHistory, setPremiumHistory] = useState<Array<{
    timestamp: Date;
    symbol: string;
    premium: number;
  }>>([]);

  // 김치 프리미엄 계산기 상태
  const [calculator, setCalculator] = useState({
    binancePrice: '',
    upbitPrice: '',
    result: null as { amount: number; percentage: number } | null,
  });

  const priceDataService = new PriceDataService();
  const kimchiPremiumService = new KimchiPremiumService();

  const refreshData = async () => {
    try {
      setLoading(true);
      setError(null);

      const rate = await priceDataService.getExchangeRate();
      setExchangeRate(rate);

      // 모든 통화에 대해 가격 데이터 업데이트
      await Promise.all(
        ALL_CURRENCIES.map(async (symbol) => {
          try {
            const [binanceData, upbitData] = await Promise.all([
              priceDataService.getBinancePrice(symbol),
              priceDataService.getUpbitPrice(symbol),
            ]);

            updatePriceData(`${symbol}-binance`, binanceData);
            updatePriceData(`${symbol}-upbit`, upbitData);

            if (rate) {
              const premium = kimchiPremiumService.calculatePremium(
                binanceData.price,
                upbitData.price,
                rate.usd_to_krw
              );

              const kimchiPremium: IKimchiPremium = {
                symbol,
                binance_price_usd: binanceData.price,
                upbit_price_krw: upbitData.price,
                upbit_price_usd: upbitData.price / rate.usd_to_krw,
                premium_amount: premium.amount,
                premium_percentage: premium.percentage,
                exchange_rate: rate.usd_to_krw,
                timestamp: new Date(),
              };

              updateKimchiPremium(symbol, kimchiPremium);

              // 히스토리에 추가
              setPremiumHistory(prev => [
                ...prev.slice(-99), // 최근 100개 유지
                {
                  timestamp: new Date(),
                  symbol,
                  premium: premium.percentage,
                },
              ]);
            }
          } catch (err) {
            console.error(`Failed to fetch ${symbol} data:`, err);
          }
        })
      );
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
    const interval = setInterval(refreshData, 30000);
    return () => clearInterval(interval);
  }, []);

  // 김치 프리미엄 랭킹 정렬
  const sortedPremiums = ALL_CURRENCIES
    .map(symbol => kimchiPremiums.get(symbol))
    .filter(Boolean)
    .sort((a, b) => b.premium_percentage - a.premium_percentage);

  const calculatePremium = () => {
    const binancePrice = parseFloat(calculator.binancePrice);
    const upbitPrice = parseFloat(calculator.upbitPrice);

    if (!isNaN(binancePrice) && !isNaN(upbitPrice) && exchangeRate) {
      const result = kimchiPremiumService.calculatePremium(
        binancePrice,
        upbitPrice,
        exchangeRate.usd_to_krw
      );
      setCalculator(prev => ({ ...prev, result }));
    } else {
      setCalculator(prev => ({ ...prev, result: null }));
    }
  };

  const getPremiumColor = (percentage: number) => {
    if (percentage > 10) return 'text-red-600';
    if (percentage > 5) return 'text-orange-600';
    if (percentage > 0) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getPremiumBadgeVariant = (percentage: number) => {
    if (percentage > 10) return 'destructive';
    if (percentage > 5) return 'secondary';
    if (percentage > 0) return 'outline';
    return 'default';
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
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Crown className="h-8 w-8 text-yellow-500" />
            김치 프리미엄 센터
          </h1>
          <p className="text-muted-foreground">
            실시간 김치 프리미엄 랭킹과 분석 도구
          </p>
        </div>
        <RefreshButton onRefresh={refreshData} isLoading={isLoading} />
      </div>

      {/* 통계 카드들 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">최고 김프</CardTitle>
            <Crown className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {sortedPremiums[0] ? `${sortedPremiums[0].premium_percentage.toFixed(2)}%` : '--'}
            </div>
            <p className="text-xs text-muted-foreground">
              {sortedPremiums[0]?.symbol || '데이터 없음'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">평균 김프</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {sortedPremiums.length > 0
                ? `${(sortedPremiums.reduce((sum, p) => sum + p.premium_percentage, 0) / sortedPremiums.length).toFixed(2)}%`
                : '--'}
            </div>
            <p className="text-xs text-muted-foreground">
              {sortedPremiums.length}개 코인 평균
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">활성 코인</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {sortedPremiums.length}
            </div>
            <p className="text-xs text-muted-foreground">
              김프 데이터 보유
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">환율</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {exchangeRate ? `₩${exchangeRate.usd_to_krw.toLocaleString()}` : '--'}
            </div>
            <p className="text-xs text-muted-foreground">
              USD/KRW
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 탭 컨텐츠 */}
      <Tabs defaultValue="ranking" className="space-y-4">
        <TabsList>
          <TabsTrigger value="ranking">실시간 랭킹</TabsTrigger>
          <TabsTrigger value="history">히스토리 차트</TabsTrigger>
          <TabsTrigger value="calculator">김프 계산기</TabsTrigger>
        </TabsList>

        <TabsContent value="ranking">
          <Card>
            <CardHeader>
              <CardTitle>실시간 김치 프리미엄 랭킹</CardTitle>
              <CardDescription>
                현재 김치 프리미엄이 높은 순서로 정렬된 암호화폐 목록
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px]">순위</TableHead>
                    <TableHead>코인</TableHead>
                    <TableHead className="text-right">Binance (USD)</TableHead>
                    <TableHead className="text-right">Upbit (KRW)</TableHead>
                    <TableHead className="text-right">Upbit (USD)</TableHead>
                    <TableHead className="text-right">김프</TableHead>
                    <TableHead className="text-right">차액</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedPremiums.map((premium, index) => (
                    <TableRow key={premium.symbol}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {index === 0 && <Crown className="h-4 w-4 text-yellow-500" />}
                          {index + 1}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{premium.symbol}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ${premium.binance_price_usd.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 6
                        })}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ₩{premium.upbit_price_krw.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ${premium.upbit_price_usd.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 6
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={getPremiumBadgeVariant(premium.premium_percentage)}>
                          <span className={getPremiumColor(premium.premium_percentage)}>
                            {premium.premium_percentage >= 0 ? '+' : ''}
                            {premium.premium_percentage.toFixed(2)}%
                          </span>
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        <span className={getPremiumColor(premium.premium_percentage)}>
                          ${premium.premium_amount.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>김치 프리미엄 히스토리</CardTitle>
              <CardDescription>
                시간대별 김치 프리미엄 변화 추이를 보여주는 차트
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PriceChart
                data={premiumHistory.slice(-20).map((item, index) => ({
                  symbol: `${item.symbol}-${index}`,
                  binancePrice: item.premium,
                  upbitPrice: item.premium + Math.random() * 2 - 1, // 시뮬레이션 데이터
                  change24h: item.premium,
                  timestamp: item.timestamp,
                }))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculator">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                김치 프리미엄 계산기
              </CardTitle>
              <CardDescription>
                Binance와 Upbit 가격을 입력하여 김치 프리미엄을 계산합니다.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="binance-price">Binance 가격 (USD)</Label>
                  <Input
                    id="binance-price"
                    type="number"
                    placeholder="예: 45000"
                    value={calculator.binancePrice}
                    onChange={(e) => setCalculator(prev => ({ ...prev, binancePrice: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="upbit-price">Upbit 가격 (KRW)</Label>
                  <Input
                    id="upbit-price"
                    type="number"
                    placeholder="예: 60000000"
                    value={calculator.upbitPrice}
                    onChange={(e) => setCalculator(prev => ({ ...prev, upbitPrice: e.target.value }))}
                  />
                </div>
              </div>

              <Button onClick={calculatePremium} className="w-full">
                김치 프리미엄 계산하기
              </Button>

              {calculator.result && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">계산 결과</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span>환율:</span>
                      <span className="font-mono">
                        {exchangeRate ? `₩${exchangeRate.usd_to_krw.toLocaleString()}` : '--'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Upbit 가격 (USD):</span>
                      <span className="font-mono">
                        ${(parseFloat(calculator.upbitPrice) / (exchangeRate?.usd_to_krw || 1)).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 6
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-t pt-2">
                      <span className="font-semibold">김치 프리미엄:</span>
                      <div className="text-right">
                        <div className={`text-xl font-bold ${getPremiumColor(calculator.result.percentage)}`}>
                          {calculator.result.percentage >= 0 ? '+' : ''}
                          {calculator.result.percentage.toFixed(2)}%
                        </div>
                        <div className={`text-sm ${getPremiumColor(calculator.result.percentage)}`}>
                          ${calculator.result.amount.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })} 차이
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}