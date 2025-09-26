// Core cryptocurrency types
export interface ICryptoCurrency {
  symbol: string;
  name: string;
  price_usd: number;
  price_krw: number;
  volume_24h: number;
  change_24h: number;
  last_updated: Date;
}

// Exchange rate types
export interface IExchangeRate {
  base: string;
  rates: Record<string, number>;
  timestamp: Date;
  usd_to_krw: number;
}

// Kimchi premium specific types
export interface IKimchiPremium {
  symbol: string;
  binance_price_usd: number;
  upbit_price_krw: number;
  upbit_price_usd: number;
  premium_amount: number;
  premium_percentage: number;
  exchange_rate: number;
  timestamp: Date;
}

// Price data for charts and analysis
export interface IPriceData {
  symbol: string;
  exchange: 'binance' | 'upbit';
  price: number;
  currency: 'USD' | 'KRW' | 'BTC';
  volume: number;
  timestamp: Date;
  change_24h?: number;
  high_24h?: number;
  low_24h?: number;
}

// API response interfaces
export interface IBinanceTickerResponse {
  symbol: string;
  price: string;
  priceChangePercent: string;
  volume: string;
  count: number;
}

export interface IUpbitTickerResponse {
  market: string;
  trade_price: number;
  change_rate: number;
  acc_trade_volume_24h: number;
  acc_trade_price_24h: number;
  high_price: number;
  low_price: number;
  timestamp: number;
}

export interface IExchangeRateResponse {
  base: string;
  date: string;
  rates: Record<string, number>;
}

// Error handling
export interface IApiError {
  message: string;
  code: string;
  timestamp: Date;
  endpoint?: string;
}

// Configuration types
export interface IAppConfig {
  refreshInterval: number;
  defaultPairs: string[];
  binanceApiUrl: string;
  upbitApiUrl: string;
  exchangeRateApiUrl: string;
  exchangeRateApiKey?: string;
}

// Store state types
export interface ICryptoStore {
  currencies: ICryptoCurrency[];
  kimchiPremiums: IKimchiPremium[];
  exchangeRate: IExchangeRate | null;
  isLoading: boolean;
  error: IApiError | null;
  lastUpdated: Date | null;
}

// Hook return types
export interface IUseCryptoPricesReturn {
  data: ICryptoCurrency[];
  isLoading: boolean;
  error: IApiError | null;
  refetch: () => void;
}

export interface IUseKimchiPremiumReturn {
  data: IKimchiPremium[];
  isLoading: boolean;
  error: IApiError | null;
  refetch: () => void;
}