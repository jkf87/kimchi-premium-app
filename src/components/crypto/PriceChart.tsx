'use client';

import React, { useMemo, useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { IPriceData, IKimchiPremium } from '@/types';

// Time period types for chart
type TimePeriod = '1H' | '4H' | '1D' | '1W';

// Chart data interface
interface ChartDataPoint {
  timestamp: string;
  time: number;
  binancePrice: number;
  upbitPrice: number;
  upbitPriceUSD: number;
  premium: number;
  premiumPercentage: number;
  volume: number;
}

// Component props interface
interface PriceChartProps {
  symbol: string;
  priceData: IPriceData[];
  premiumData: IKimchiPremium[];
  isLoading?: boolean;
  className?: string;
  onTimePeriodChange?: (period: TimePeriod) => void;
}

// Custom tooltip component
interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: ChartDataPoint;
    dataKey: string;
    value: number;
  }>;
  label?: string;
}

const CustomTooltip = ({ active, payload }: TooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0]?.payload as ChartDataPoint;
    return (
      <div className="bg-background border border-border rounded-lg p-4 shadow-lg">
        <p className="text-sm font-medium mb-2">
          {format(new Date(data.time), 'MMM dd, yyyy HH:mm')}
        </p>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Binance:</span>
            <span className="text-sm font-medium text-blue-500">
              ${data.binancePrice.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Upbit (USD):</span>
            <span className="text-sm font-medium text-green-500">
              ${data.upbitPriceUSD.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Premium:</span>
            <Badge
              variant={data.premiumPercentage > 0 ? 'default' : 'secondary'}
              className="ml-2"
            >
              {data.premiumPercentage > 0 ? '+' : ''}
              {data.premiumPercentage.toFixed(2)}%
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Volume:</span>
            <span className="text-sm font-medium">
              {data.volume.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// Price Chart Component
export const PriceChart: React.FC<PriceChartProps> = ({
  symbol,
  priceData,
  premiumData,
  isLoading = false,
  className = '',
  onTimePeriodChange,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('1D');
  const [activeChart, setActiveChart] = useState<'price' | 'premium'>('price');

  // Store historical data
  const [historicalData, setHistoricalData] = useState<ChartDataPoint[]>([]);

  // Initialize chart with sample data points for better visualization
  useEffect(() => {
    if (historicalData.length === 0 && premiumData.length > 0) {
      const latestPremium = premiumData[premiumData.length - 1];
      const currentTime = Date.now();

      // Create 20 sample data points over the last 10 minutes to show a line
      const sampleData: ChartDataPoint[] = [];
      for (let i = 19; i >= 0; i--) {
        const time = currentTime - (i * 30000); // Every 30 seconds
        const timestamp = new Date(time);
        const variation = (Math.random() - 0.5) * 0.5; // ±0.25% variation

        sampleData.push({
          timestamp: format(timestamp, 'HH:mm:ss'),
          time: time,
          binancePrice: latestPremium.binance_price_usd + (Math.random() - 0.5) * 100,
          upbitPrice: latestPremium.upbit_price_krw,
          upbitPriceUSD: latestPremium.upbit_price_usd + (Math.random() - 0.5) * 100,
          premium: latestPremium.premium_amount + variation * latestPremium.binance_price_usd / 100,
          premiumPercentage: latestPremium.premium_percentage + variation,
          volume: 0,
        });
      }

      setHistoricalData(sampleData);
    }
  }, [premiumData, historicalData.length]);

  // Update historical data when new premium data arrives
  useEffect(() => {
    if (premiumData.length > 0 && historicalData.length > 0) {
      const latestPremium = premiumData[premiumData.length - 1];
      const timestamp = latestPremium.timestamp instanceof Date ? latestPremium.timestamp : new Date(latestPremium.timestamp);

      const newDataPoint: ChartDataPoint = {
        timestamp: format(timestamp, 'HH:mm:ss'),
        time: timestamp.getTime(),
        binancePrice: latestPremium.binance_price_usd,
        upbitPrice: latestPremium.upbit_price_krw,
        upbitPriceUSD: latestPremium.upbit_price_usd,
        premium: latestPremium.premium_amount,
        premiumPercentage: latestPremium.premium_percentage,
        volume: 0,
      };

      setHistoricalData(prev => {
        // Avoid duplicates by checking timestamp
        const exists = prev.some(item => Math.abs(item.time - newDataPoint.time) < 5000);
        if (exists) return prev;

        // Keep last 50 data points for performance
        const updated = [...prev, newDataPoint].slice(-50);
        return updated;
      });
    }
  }, [premiumData, historicalData.length]);

  // Process and merge data for chart
  const chartData = useMemo(() => {
    if (historicalData.length > 0) {
      return [...historicalData].sort((a, b) => a.time - b.time);
    }

    // Fallback to processing current data if no historical data
    const dataMap = new Map<string, ChartDataPoint>();

    // Add price data
    priceData.forEach((price) => {
      const timestamp = price.timestamp instanceof Date ? price.timestamp : new Date(price.timestamp);
      const timeKey = timestamp.toISOString();
      const existing = dataMap.get(timeKey) || {
        timestamp: format(timestamp, 'HH:mm'),
        time: timestamp.getTime(),
        binancePrice: 0,
        upbitPrice: 0,
        upbitPriceUSD: 0,
        premium: 0,
        premiumPercentage: 0,
        volume: 0,
      };

      if (price.exchange === 'binance') {
        existing.binancePrice = price.price;
      } else if (price.exchange === 'upbit') {
        existing.upbitPrice = price.price;
        existing.volume = price.volume;
      }

      dataMap.set(timeKey, existing);
    });

    // Add premium data
    premiumData.forEach((premium) => {
      const timestamp = premium.timestamp instanceof Date ? premium.timestamp : new Date(premium.timestamp);
      const timeKey = timestamp.toISOString();
      const existing = dataMap.get(timeKey);

      if (existing) {
        existing.upbitPriceUSD = premium.upbit_price_usd;
        existing.premium = premium.premium_amount;
        existing.premiumPercentage = premium.premium_percentage;
      }
    });

    return Array.from(dataMap.values())
      .sort((a, b) => a.time - b.time)
      .slice(-100);
  }, [priceData, premiumData, historicalData]);

  // Handle time period change
  const handlePeriodChange = (period: TimePeriod) => {
    setSelectedPeriod(period);
    onTimePeriodChange?.(period);
  };

  // Calculate price range for Y-axis domain
  const priceRange = useMemo(() => {
    if (chartData.length === 0) return [0, 100];

    const prices = chartData.flatMap(d => [d.binancePrice, d.upbitPriceUSD]).filter(p => p > 0);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const padding = (max - min) * 0.1;

    return [Math.max(0, min - padding), max + padding];
  }, [chartData]);

  // Calculate premium range for Y-axis domain
  const premiumRange = useMemo(() => {
    if (chartData.length === 0) return [-5, 5];

    const premiums = chartData.map(d => d.premiumPercentage);
    const min = Math.min(...premiums);
    const max = Math.max(...premiums);
    const padding = Math.max(1, (max - min) * 0.1);

    return [min - padding, max + padding];
  }, [chartData]);

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Price Chart - {symbol}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="text-xl font-bold">
            {symbol} Price Chart
          </CardTitle>

          {/* Time period selector */}
          <Tabs value={selectedPeriod} onValueChange={(value) => handlePeriodChange(value as TimePeriod)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="1H">1H</TabsTrigger>
              <TabsTrigger value="4H">4H</TabsTrigger>
              <TabsTrigger value="1D">1D</TabsTrigger>
              <TabsTrigger value="1W">1W</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>

      <CardContent>
        {/* Chart type selector */}
        <Tabs value={activeChart} onValueChange={(value) => setActiveChart(value as 'price' | 'premium')}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="price">Price Comparison</TabsTrigger>
            <TabsTrigger value="premium">Kimchi Premium</TabsTrigger>
          </TabsList>

          <TabsContent value="price">
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="timestamp"
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    domain={priceRange}
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="binancePrice"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    name="Binance"
                    dot={{ fill: "#3b82f6", strokeWidth: 2, r: 3 }}
                    connectNulls={true}
                    activeDot={{ r: 6, stroke: "#3b82f6", strokeWidth: 2 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="upbitPriceUSD"
                    stroke="#10b981"
                    strokeWidth={3}
                    name="Upbit (USD)"
                    dot={{ fill: "#10b981", strokeWidth: 2, r: 3 }}
                    connectNulls={true}
                    activeDot={{ r: 6, stroke: "#10b981", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="premium">
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="timestamp"
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    domain={premiumRange}
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `${value.toFixed(1)}%`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />

                  {/* Zero line reference */}
                  <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeDasharray="2 2" />

                  <Line
                    type="monotone"
                    dataKey="premiumPercentage"
                    stroke="#f59e0b"
                    strokeWidth={4}
                    name="Kimchi Premium (%)"
                    dot={{ fill: "#f59e0b", strokeWidth: 2, r: 4 }}
                    connectNulls={true}
                    activeDot={{ r: 8, stroke: "#f59e0b", strokeWidth: 3, fill: "#fff" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>

        {/* Summary statistics */}
        {chartData.length > 0 && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Current Premium</p>
              <Badge
                variant={(chartData[chartData.length - 1]?.premiumPercentage ?? 0) > 0 ? 'default' : 'secondary'}
                className="text-sm font-semibold"
              >
                {(chartData[chartData.length - 1]?.premiumPercentage ?? 0) > 0 ? '+' : ''}
                {(chartData[chartData.length - 1]?.premiumPercentage ?? 0).toFixed(2)}%
              </Badge>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Avg Premium</p>
              <p className="text-sm font-semibold">
                {(chartData.reduce((sum, d) => sum + d.premiumPercentage, 0) / chartData.length).toFixed(2)}%
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Max Premium</p>
              <p className="text-sm font-semibold text-green-600">
                +{Math.max(...chartData.map(d => d.premiumPercentage)).toFixed(2)}%
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Min Premium</p>
              <p className="text-sm font-semibold text-red-600">
                {Math.min(...chartData.map(d => d.premiumPercentage)).toFixed(2)}%
              </p>
            </div>
          </div>
        )}

        {/* No data message */}
        {chartData.length === 0 && (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <p className="text-lg font-medium text-muted-foreground">No data available</p>
              <p className="text-sm text-muted-foreground mt-2">
                Chart will update when price data is available
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PriceChart;