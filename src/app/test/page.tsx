'use client';

import React from 'react';
import { PriceChart, ExchangeSelector } from '@/components/crypto';
import type { IPriceData, IKimchiPremium } from '@/types';

// Mock data for testing our components
const generateMockPriceData = (): IPriceData[] => {
  const baseTime = Date.now() - 24 * 60 * 60 * 1000; // 24 hours ago
  const data: IPriceData[] = [];

  for (let i = 0; i < 48; i++) {
    const timestamp = new Date(baseTime + i * 30 * 60 * 1000); // Every 30 minutes

    // Binance data
    data.push({
      symbol: 'BTCUSDT',
      exchange: 'binance',
      price: 45000 + Math.random() * 2000 - 1000,
      currency: 'USD',
      volume: 1000000 + Math.random() * 500000,
      timestamp,
      change_24h: Math.random() * 10 - 5,
      high_24h: 46000,
      low_24h: 44000,
    });

    // Upbit data
    data.push({
      symbol: 'KRW-BTC',
      exchange: 'upbit',
      price: 60000000 + Math.random() * 2000000 - 1000000,
      currency: 'KRW',
      volume: 500000 + Math.random() * 200000,
      timestamp,
      change_24h: Math.random() * 8 - 4,
      high_24h: 61000000,
      low_24h: 58000000,
    });
  }

  return data;
};

const generateMockPremiumData = (): IKimchiPremium[] => {
  const baseTime = Date.now() - 24 * 60 * 60 * 1000;
  const data: IKimchiPremium[] = [];

  for (let i = 0; i < 48; i++) {
    const timestamp = new Date(baseTime + i * 30 * 60 * 1000);
    const binancePrice = 45000 + Math.random() * 2000 - 1000;
    const upbitPriceKrw = 60000000 + Math.random() * 2000000 - 1000000;
    const exchangeRate = 1307 + Math.random() * 20 - 10;
    const upbitPriceUsd = upbitPriceKrw / exchangeRate;
    const premium = upbitPriceUsd - binancePrice;
    const premiumPercentage = (premium / binancePrice) * 100;

    data.push({
      symbol: 'BTC',
      binance_price_usd: binancePrice,
      upbit_price_krw: upbitPriceKrw,
      upbit_price_usd: upbitPriceUsd,
      premium_amount: premium,
      premium_percentage: premiumPercentage,
      exchange_rate: exchangeRate,
      timestamp,
    });
  }

  return data;
};

export default function TestPage() {
  const [selectedExchanges, setSelectedExchanges] = React.useState<string[]>(['binance', 'upbit']);
  const [mockPriceData] = React.useState(() => generateMockPriceData());
  const [mockPremiumData] = React.useState(() => generateMockPremiumData());

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Kimchi Premium App</h1>
          <h2 className="text-2xl font-semibold text-muted-foreground">Component Testing</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Testing the Phase 4 Group 2 components: PriceChart and ExchangeSelector with live mock data.
          </p>
        </div>

        <div className="space-y-12">
          {/* Exchange Selector Section */}
          <section className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-semibold mb-2">Exchange Selector</h3>
              <p className="text-muted-foreground">Multi-selection with status indicators</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Default variant */}
              <div>
                <h4 className="text-lg font-medium mb-3">Default</h4>
                <ExchangeSelector
                  selectedExchanges={selectedExchanges}
                  onSelectionChange={setSelectedExchanges}
                  showStatus={true}
                />
              </div>

              {/* Compact variant */}
              <div>
                <h4 className="text-lg font-medium mb-3">Compact</h4>
                <ExchangeSelector
                  selectedExchanges={selectedExchanges.slice(0, 1)}
                  onSelectionChange={(exchanges) => setSelectedExchanges([exchanges[0] || 'binance'])}
                  variant="compact"
                  showStatus={true}
                />
              </div>

              {/* Detailed variant */}
              <div>
                <h4 className="text-lg font-medium mb-3">Detailed</h4>
                <ExchangeSelector
                  selectedExchanges={selectedExchanges}
                  onSelectionChange={setSelectedExchanges}
                  variant="detailed"
                  showStatus={true}
                />
              </div>
            </div>
          </section>

          {/* Price Chart Section */}
          <section className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-semibold mb-2">Price Chart</h3>
              <p className="text-muted-foreground">
                Interactive price comparison and kimchi premium visualization
              </p>
            </div>

            <div className="w-full">
              <PriceChart
                symbol="BTC"
                priceData={mockPriceData}
                premiumData={mockPremiumData}
                onTimePeriodChange={(period) => console.log('Time period changed:', period)}
              />
            </div>
          </section>

          {/* Component Status */}
          <section className="space-y-4">
            <div className="text-center">
              <h3 className="text-2xl font-semibold mb-2">Component Status</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 border rounded-lg">
                <h4 className="text-lg font-medium mb-3">Selected Exchanges</h4>
                <div className="space-y-2">
                  {selectedExchanges.length === 0 ? (
                    <p className="text-muted-foreground">No exchanges selected</p>
                  ) : (
                    selectedExchanges.map((exchange) => (
                      <div key={exchange} className="flex items-center justify-between p-2 bg-muted rounded">
                        <span className="capitalize font-medium">{exchange}</span>
                        <span className="text-sm text-green-600">Online</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="p-6 border rounded-lg">
                <h4 className="text-lg font-medium mb-3">Data Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Price Data Points:</span>
                    <span className="font-medium">{mockPriceData.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Premium Data Points:</span>
                    <span className="font-medium">{mockPremiumData.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Time Range:</span>
                    <span className="font-medium">24 hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Update Interval:</span>
                    <span className="font-medium">30 minutes</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="text-center text-muted-foreground pt-8 border-t">
          <p>Phase 4 - Group 2 Components Implementation Complete</p>
        </footer>
      </div>
    </div>
  );
}