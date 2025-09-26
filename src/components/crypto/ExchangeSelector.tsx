'use client';

import React, { useState, useCallback } from 'react';
import { Check, Wifi, WifiOff, TrendingUp, Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// Exchange information interface
export interface ExchangeInfo {
  id: 'binance' | 'upbit';
  name: string;
  displayName: string;
  country: string;
  currency: 'USD' | 'KRW';
  isOnline: boolean;
  lastPing?: number;
  icon: React.ReactNode;
  description: string;
  tradingPairs?: number;
  volume24h?: number;
}

// Component props interface
interface ExchangeSelectorProps {
  selectedExchanges: string[];
  onSelectionChange: (exchanges: string[]) => void;
  exchanges?: ExchangeInfo[];
  isLoading?: boolean;
  maxSelections?: number;
  className?: string;
  variant?: 'default' | 'compact' | 'detailed';
  showStatus?: boolean;
  onExchangeHealthCheck?: (exchangeId: string) => Promise<boolean>;
}

// Default exchange configurations
const defaultExchanges: ExchangeInfo[] = [
  {
    id: 'binance',
    name: 'Binance',
    displayName: 'Binance Global',
    country: 'Global',
    currency: 'USD',
    isOnline: true,
    icon: <Globe className="h-4 w-4" />,
    description: 'World\'s largest cryptocurrency exchange by volume',
    tradingPairs: 1500,
    volume24h: 0,
  },
  {
    id: 'upbit',
    name: 'Upbit',
    displayName: 'Upbit Korea',
    country: 'South Korea',
    currency: 'KRW',
    isOnline: true,
    icon: <TrendingUp className="h-4 w-4" />,
    description: 'Leading Korean cryptocurrency exchange',
    tradingPairs: 200,
    volume24h: 0,
  },
];

// Status indicator component
const StatusIndicator: React.FC<{
  isOnline: boolean;
  lastPing?: number | undefined;
}> = ({
  isOnline,
  lastPing
}) => {
  const getStatusInfo = () => {
    if (!isOnline) {
      return {
        icon: <WifiOff className="h-3 w-3" />,
        color: 'text-red-500',
        bgColor: 'bg-red-100 dark:bg-red-900/20',
        text: 'Offline',
      };
    }

    const pingTime = lastPing || 0;
    if (pingTime < 100) {
      return {
        icon: <Wifi className="h-3 w-3" />,
        color: 'text-green-500',
        bgColor: 'bg-green-100 dark:bg-green-900/20',
        text: 'Excellent',
      };
    } else if (pingTime < 300) {
      return {
        icon: <Wifi className="h-3 w-3" />,
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-100 dark:bg-yellow-900/20',
        text: 'Good',
      };
    } else {
      return {
        icon: <Wifi className="h-3 w-3" />,
        color: 'text-orange-500',
        bgColor: 'bg-orange-100 dark:bg-orange-900/20',
        text: 'Slow',
      };
    }
  };

  const status = getStatusInfo();

  return (
    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${status.bgColor} ${status.color}`}>
      {status.icon}
      <span>{status.text}</span>
      {lastPing && <span className="text-xs opacity-75">({lastPing}ms)</span>}
    </div>
  );
};

// Exchange card component for detailed view
const ExchangeCard: React.FC<{
  exchange: ExchangeInfo;
  isSelected: boolean;
  onToggle: () => void;
  showStatus: boolean;
  isDisabled?: boolean;
}> = ({ exchange, isSelected, onToggle, showStatus, isDisabled = false }) => {
  return (
    <Card
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected ? 'ring-2 ring-primary bg-primary/5' : ''
      } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      onClick={isDisabled ? undefined : onToggle}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
              {exchange.icon}
            </div>
            <div>
              <h3 className="font-semibold text-sm">{exchange.displayName}</h3>
              <p className="text-xs text-muted-foreground">{exchange.country}</p>
              <p className="text-xs text-muted-foreground">{exchange.description}</p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            {isSelected && (
              <Check className="h-4 w-4 text-primary" />
            )}

            {showStatus && (
              <StatusIndicator
                isOnline={exchange.isOnline}
                lastPing={exchange.lastPing}
              />
            )}
          </div>
        </div>

        {/* Additional exchange info */}
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>Currency: {exchange.currency}</span>
            {exchange.tradingPairs && (
              <span>Pairs: {exchange.tradingPairs.toLocaleString()}</span>
            )}
          </div>

          {exchange.volume24h && exchange.volume24h > 0 && (
            <Badge variant="outline" className="text-xs">
              Vol: ${(exchange.volume24h / 1e9).toFixed(1)}B
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// Main ExchangeSelector component
export const ExchangeSelector: React.FC<ExchangeSelectorProps> = ({
  selectedExchanges,
  onSelectionChange,
  exchanges = defaultExchanges,
  isLoading = false,
  maxSelections = 2,
  className = '',
  variant = 'default',
  showStatus = true,
  onExchangeHealthCheck,
}) => {
  const [isCheckingHealth, setIsCheckingHealth] = useState<Record<string, boolean>>({});

  // Handle exchange selection toggle
  const handleToggleExchange = useCallback((exchangeId: string) => {
    const isCurrentlySelected = selectedExchanges.includes(exchangeId);

    if (isCurrentlySelected) {
      // Remove from selection
      onSelectionChange(selectedExchanges.filter(id => id !== exchangeId));
    } else {
      // Add to selection (if not at max limit)
      if (selectedExchanges.length < maxSelections) {
        onSelectionChange([...selectedExchanges, exchangeId]);
      }
    }
  }, [selectedExchanges, onSelectionChange, maxSelections]);

  // Handle health check
  const handleHealthCheck = useCallback(async (exchangeId: string) => {
    if (!onExchangeHealthCheck) return;

    setIsCheckingHealth(prev => ({ ...prev, [exchangeId]: true }));

    try {
      await onExchangeHealthCheck(exchangeId);
    } catch (error) {
      console.error(`Health check failed for ${exchangeId}:`, error);
    } finally {
      setIsCheckingHealth(prev => ({ ...prev, [exchangeId]: false }));
    }
  }, [onExchangeHealthCheck]);

  // Compact variant (dropdown select)
  if (variant === 'compact') {
    return (
      <div className={className}>
        <Select
          value={selectedExchanges[0] || ''}
          onValueChange={(value) => onSelectionChange([value])}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select exchange" />
          </SelectTrigger>
          <SelectContent>
            {exchanges.map((exchange) => (
              <SelectItem
                key={exchange.id}
                value={exchange.id}
                disabled={!exchange.isOnline}
              >
                <div className="flex items-center gap-2">
                  {exchange.icon}
                  <span>{exchange.displayName}</span>
                  {showStatus && (
                    <StatusIndicator
                      isOnline={exchange.isOnline}
                      lastPing={exchange.lastPing}
                    />
                  )}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className={className}>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Default and detailed variants
  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Select Exchanges</CardTitle>
            <Badge variant="outline" className="text-xs">
              {selectedExchanges.length}/{maxSelections} selected
            </Badge>
          </div>
          {maxSelections > 1 && (
            <p className="text-sm text-muted-foreground">
              Choose up to {maxSelections} exchanges to compare prices and calculate kimchi premium.
            </p>
          )}
        </CardHeader>

        <CardContent className="space-y-3">
          {exchanges.map((exchange) => {
            const isSelected = selectedExchanges.includes(exchange.id);
            const isDisabled = !isSelected && selectedExchanges.length >= maxSelections;

            if (variant === 'detailed') {
              return (
                <ExchangeCard
                  key={exchange.id}
                  exchange={exchange}
                  isSelected={isSelected}
                  onToggle={() => handleToggleExchange(exchange.id)}
                  showStatus={showStatus}
                  isDisabled={isDisabled}
                />
              );
            }

            // Default variant - compact cards
            return (
              <div
                key={exchange.id}
                className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all duration-200 hover:bg-muted/50 ${
                  isSelected ? 'border-primary bg-primary/5' : ''
                } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={isDisabled ? undefined : () => handleToggleExchange(exchange.id)}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    {exchange.icon}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{exchange.displayName}</p>
                    <p className="text-xs text-muted-foreground">
                      {exchange.currency} • {exchange.country}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {showStatus && (
                    <StatusIndicator
                      isOnline={exchange.isOnline}
                      lastPing={exchange.lastPing}
                    />
                  )}

                  {onExchangeHealthCheck && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleHealthCheck(exchange.id);
                      }}
                      disabled={isCheckingHealth[exchange.id]}
                    >
                      {isCheckingHealth[exchange.id] ? (
                        <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      ) : (
                        <Wifi className="h-3 w-3" />
                      )}
                    </Button>
                  )}

                  {isSelected && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </div>
              </div>
            );
          })}

          {/* Selection summary */}
          {selectedExchanges.length > 0 && (
            <div className="mt-4 p-3 bg-muted/50 rounded-lg">
              <h4 className="text-sm font-medium mb-2">Selected Exchanges:</h4>
              <div className="flex flex-wrap gap-2">
                {selectedExchanges.map((exchangeId) => {
                  const exchange = exchanges.find(e => e.id === exchangeId);
                  return exchange ? (
                    <Badge key={exchangeId} variant="secondary" className="flex items-center gap-1">
                      {exchange.icon}
                      {exchange.name}
                      <button
                        className="ml-1 hover:bg-destructive hover:text-destructive-foreground rounded-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleExchange(exchangeId);
                        }}
                      >
                        ×
                      </button>
                    </Badge>
                  ) : null;
                })}
              </div>
            </div>
          )}

          {/* No selection message */}
          {selectedExchanges.length === 0 && (
            <div className="text-center py-4 text-muted-foreground">
              <p className="text-sm">No exchanges selected</p>
              <p className="text-xs">Select at least one exchange to start comparing prices</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ExchangeSelector;