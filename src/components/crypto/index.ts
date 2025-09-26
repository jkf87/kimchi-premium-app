/**
 * Crypto components exports
 * Phase 4 - UI Components Group 1, Group 2 & Group 3
 */

// Group 1 Components
// Individual cryptocurrency price display card
export { CryptoPriceCard } from './CryptoPriceCard';
export type { default as CryptoPriceCardType } from './CryptoPriceCard';

// Kimchi premium indicator with color coding and trend display
export { KimchiPremiumIndicator } from './KimchiPremiumIndicator';
export type { default as KimchiPremiumIndicatorType } from './KimchiPremiumIndicator';

// Data refresh button with loading states and auto-refresh
export { RefreshButton } from './RefreshButton';
export type { default as RefreshButtonType } from './RefreshButton';

// Group 2 Components
// Price chart component with recharts integration
export { PriceChart, default as PriceChartDefault } from './PriceChart';

// Exchange selector component with multi-selection support
export { ExchangeSelector, default as ExchangeSelectorDefault } from './ExchangeSelector';
export type { ExchangeInfo } from './ExchangeSelector';

// Group 3 Components (New)
// Cryptocurrency table with sorting, filtering and pagination
export { CurrencyTable } from './CurrencyTable';
export type { CurrencyTableProps } from './CurrencyTable';

// Price comparison component with exchange-by-exchange analysis
export { PriceComparison } from './PriceComparison';
export type { PriceComparisonProps } from './PriceComparison';

// Re-export for convenience
export { CryptoPriceCard as PriceCard } from './CryptoPriceCard';
export { KimchiPremiumIndicator as PremiumIndicator } from './KimchiPremiumIndicator';
export { RefreshButton as DataRefreshButton } from './RefreshButton';

// Re-export commonly used types for convenience
export type { IPriceData, IKimchiPremium, IApiError } from '@/types';