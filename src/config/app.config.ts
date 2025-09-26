import { IAppConfig } from '@/types';

/**
 * Application Configuration
 * Central configuration management following DRY principle
 */
export const appConfig: IAppConfig = {
  // API Configuration
  binanceApiUrl: process.env.NEXT_PUBLIC_BINANCE_API_URL || 'https://api.binance.com',
  upbitApiUrl: process.env.NEXT_PUBLIC_UPBIT_API_URL || 'https://api.upbit.com',
  exchangeRateApiUrl: process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_URL || 'https://api.exchangerate-api.com/v4/latest',
  ...(process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_KEY && {
    exchangeRateApiKey: process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_KEY,
  }),

  // Application Settings
  refreshInterval: parseInt(process.env.NEXT_PUBLIC_REFRESH_INTERVAL || '5000', 10),
  defaultPairs: (process.env.NEXT_PUBLIC_DEFAULT_PAIRS || 'BTC,ETH,ADA,DOT,SOL').split(','),
};

/**
 * Validation function for configuration
 */
export const validateConfig = (config: IAppConfig): boolean => {
  const requiredFields = ['binanceApiUrl', 'upbitApiUrl', 'exchangeRateApiUrl'];

  for (const field of requiredFields) {
    if (!config[field as keyof IAppConfig]) {
      console.error(`Missing required configuration: ${field}`);
      return false;
    }
  }

  if (config.refreshInterval < 1000) {
    console.warn('Refresh interval is too low, minimum is 1000ms');
    return false;
  }

  if (config.defaultPairs.length === 0) {
    console.warn('No default pairs configured');
    return false;
  }

  return true;
};

// Validate configuration on load
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  const isValid = validateConfig(appConfig);
  if (!isValid) {
    console.error('Invalid application configuration detected');
  } else {
    console.log('Application configuration loaded successfully');
  }
}