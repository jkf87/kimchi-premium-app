/**
 * Validation Utilities
 * Provides validation functions for data integrity and type safety
 */

/**
 * Validate cryptocurrency symbol format
 * @param symbol - The symbol to validate
 * @returns boolean - True if valid
 */
export const isValidCryptoSymbol = (symbol: string): boolean => {
  if (!symbol || typeof symbol !== 'string') return false;

  // Must be 2-10 characters, letters/numbers only
  const symbolRegex = /^[A-Z0-9]{2,10}$/;
  return symbolRegex.test(symbol.toUpperCase());
};

/**
 * Validate price value
 * @param price - The price to validate
 * @returns boolean - True if valid
 */
export const isValidPrice = (price: number): boolean => {
  return typeof price === 'number' && price > 0 && isFinite(price);
};

/**
 * Validate percentage value
 * @param percentage - The percentage to validate
 * @param allowNegative - Whether negative values are allowed
 * @returns boolean - True if valid
 */
export const isValidPercentage = (percentage: number, allowNegative: boolean = true): boolean => {
  if (typeof percentage !== 'number' || !isFinite(percentage)) return false;

  if (!allowNegative && percentage < 0) return false;

  // Reasonable range for percentage (-1000% to 10000%)
  return percentage >= -1000 && percentage <= 10000;
};

/**
 * Validate timestamp
 * @param timestamp - The timestamp to validate
 * @returns boolean - True if valid
 */
export const isValidTimestamp = (timestamp: Date): boolean => {
  if (!(timestamp instanceof Date)) return false;

  const now = new Date();
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

  return timestamp >= oneYearAgo && timestamp <= oneHourFromNow;
};

/**
 * Validate exchange rate
 * @param rate - The exchange rate to validate
 * @returns boolean - True if valid
 */
export const isValidExchangeRate = (rate: number): boolean => {
  // USD/KRW rate should be between 1000 and 2000 (reasonable range)
  return typeof rate === 'number' && rate >= 1000 && rate <= 2000 && isFinite(rate);
};

/**
 * Sanitize cryptocurrency symbol
 * @param symbol - The symbol to sanitize
 * @returns string - Sanitized symbol
 */
export const sanitizeCryptoSymbol = (symbol: string): string => {
  if (typeof symbol !== 'string') return '';

  return symbol
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .substring(0, 10);
};

/**
 * Format price for display
 * @param price - The price to format
 * @param currency - The currency ('USD' or 'KRW')
 * @returns string - Formatted price string
 */
export const formatPrice = (price: number, currency: 'USD' | 'KRW' = 'USD'): string => {
  if (!isValidPrice(price)) return 'N/A';

  if (currency === 'USD') {
    if (price >= 1000) {
      return `$${price.toFixed(2)}`;
    } else if (price >= 1) {
      return `$${price.toFixed(4)}`;
    } else {
      return `$${price.toFixed(6)}`;
    }
  } else {
    return `₩${price.toLocaleString('ko-KR', { maximumFractionDigits: 0 })}`;
  }
};

/**
 * Format percentage for display
 * @param percentage - The percentage to format
 * @returns string - Formatted percentage string
 */
export const formatPercentage = (percentage: number): string => {
  if (!isValidPercentage(percentage)) return 'N/A';

  const sign = percentage >= 0 ? '+' : '';
  return `${sign}${percentage.toFixed(2)}%`;
};

/**
 * Format volume for display
 * @param volume - The volume to format
 * @returns string - Formatted volume string
 */
export const formatVolume = (volume: number): string => {
  if (!isValidPrice(volume)) return 'N/A';

  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(2)}M`;
  } else if (volume >= 1000) {
    return `${(volume / 1000).toFixed(2)}K`;
  } else {
    return volume.toFixed(2);
  }
};

/**
 * Check if two timestamps are within a certain time difference
 * @param timestamp1 - First timestamp
 * @param timestamp2 - Second timestamp
 * @param maxDifferenceMs - Maximum allowed difference in milliseconds
 * @returns boolean - True if within range
 */
export const areTimestampsClose = (
  timestamp1: Date,
  timestamp2: Date,
  maxDifferenceMs: number = 60000 // 1 minute default
): boolean => {
  const diff = Math.abs(timestamp1.getTime() - timestamp2.getTime());
  return diff <= maxDifferenceMs;
};