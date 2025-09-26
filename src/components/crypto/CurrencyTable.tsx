"use client";

import React, { useState, useMemo } from 'react';
import { ICryptoCurrency, IKimchiPremium } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowUpDown, ArrowUp, ArrowDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CurrencyTableProps {
  currencies: ICryptoCurrency[];
  kimchiPremiums?: IKimchiPremium[];
  isLoading?: boolean;
  onRowClick?: (currency: ICryptoCurrency) => void;
  pageSize?: number;
  searchable?: boolean;
  className?: string;
}

type SortField = 'symbol' | 'name' | 'price_usd' | 'price_krw' | 'volume_24h' | 'change_24h' | 'kimchi_premium';
type SortDirection = 'asc' | 'desc' | null;

const CurrencyTable: React.FC<CurrencyTableProps> = ({
  currencies,
  kimchiPremiums = [],
  isLoading = false,
  onRowClick,
  pageSize = 20,
  searchable = true,
  className,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('volume_24h');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Merge currencies with kimchi premium data
  const enrichedCurrencies = useMemo(() => {
    return currencies.map(currency => {
      const kimchiData = Array.isArray(kimchiPremiums)
        ? kimchiPremiums.find(kp => kp.symbol === currency.symbol)
        : undefined;
      return {
        ...currency,
        kimchi_premium: kimchiData?.premium_percentage || 0,
        kimchi_amount: kimchiData?.premium_amount || 0,
      };
    });
  }, [currencies, kimchiPremiums]);

  // Filter currencies based on search term
  const filteredCurrencies = useMemo(() => {
    if (!searchTerm) return enrichedCurrencies;
    return enrichedCurrencies.filter(currency =>
      currency.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      currency.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [enrichedCurrencies, searchTerm]);

  // Sort currencies
  const sortedCurrencies = useMemo(() => {
    if (!sortField || !sortDirection) return filteredCurrencies;

    return [...filteredCurrencies].sort((a, b) => {
      let aValue: number | string | Date = a[sortField as keyof typeof a];
      let bValue: number | string | Date = b[sortField as keyof typeof b];

      // Convert Date objects to timestamps for comparison
      if (aValue instanceof Date) aValue = aValue.getTime();
      if (bValue instanceof Date) bValue = bValue.getTime();

      // Convert strings to lowercase for case-insensitive comparison
      if (typeof aValue === 'string') aValue = aValue.toLowerCase();
      if (typeof bValue === 'string') bValue = bValue.toLowerCase();

      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
  }, [filteredCurrencies, sortField, sortDirection]);

  // Paginate currencies
  const paginatedCurrencies = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return sortedCurrencies.slice(startIndex, endIndex);
  }, [sortedCurrencies, currentPage, pageSize]);

  const totalPages = Math.ceil(sortedCurrencies.length / pageSize);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(current =>
        current === 'asc' ? 'desc' : current === 'desc' ? null : 'asc'
      );
      if (sortDirection === 'desc') {
        setSortField('volume_24h');
      }
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    setCurrentPage(1);
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="ml-2 h-4 w-4" />;
    if (sortDirection === 'asc') return <ArrowUp className="ml-2 h-4 w-4" />;
    if (sortDirection === 'desc') return <ArrowDown className="ml-2 h-4 w-4" />;
    return <ArrowUpDown className="ml-2 h-4 w-4" />;
  };

  const formatPrice = (price: number, currency: 'USD' | 'KRW' = 'USD') => {
    if (currency === 'USD') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 8,
      }).format(price);
    } else {
      return new Intl.NumberFormat('ko-KR', {
        style: 'currency',
        currency: 'KRW',
        maximumFractionDigits: 0,
      }).format(price);
    }
  };

  const formatVolume = (volume: number | undefined) => {
    if (!volume || isNaN(volume)) {
      return '$0.00';
    }
    if (volume >= 1e9) {
      return `$${(volume / 1e9).toFixed(2)}B`;
    }
    if (volume >= 1e6) {
      return `$${(volume / 1e6).toFixed(2)}M`;
    }
    if (volume >= 1e3) {
      return `$${(volume / 1e3).toFixed(2)}K`;
    }
    return `$${volume.toFixed(2)}`;
  };

  const formatChange = (change: number | undefined) => {
    const safeChange = change || 0;
    const isPositive = safeChange >= 0;
    return (
      <Badge
        variant={isPositive ? "default" : "destructive"}
        className={cn(
          "text-xs",
          isPositive ? "bg-green-500/10 text-green-500 hover:bg-green-500/20" : ""
        )}
      >
        {isPositive ? '+' : ''}{safeChange.toFixed(2)}%
      </Badge>
    );
  };

  const formatKimchiPremium = (premium: number) => {
    if (Math.abs(premium) < 0.01) return <span className="text-muted-foreground">-</span>;

    const isPositive = premium > 0;
    return (
      <Badge
        variant={isPositive ? "default" : "secondary"}
        className={cn(
          "text-xs font-mono",
          isPositive
            ? "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20"
            : "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20"
        )}
      >
        {isPositive ? '+' : ''}{premium.toFixed(2)}%
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="h-10 bg-muted animate-pulse rounded" />
        <div className="space-y-2">
          {Array.from({ length: pageSize }).map((_, i) => (
            <div key={i} className="h-12 bg-muted/50 animate-pulse rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {searchable && (
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="코인명 또는 심볼 검색..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 border rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('symbol')}
                  className="h-auto p-0 font-medium hover:bg-transparent"
                >
                  심볼
                  {getSortIcon('symbol')}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('name')}
                  className="h-auto p-0 font-medium hover:bg-transparent"
                >
                  이름
                  {getSortIcon('name')}
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('price_usd')}
                  className="h-auto p-0 font-medium hover:bg-transparent"
                >
                  USD 가격
                  {getSortIcon('price_usd')}
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('price_krw')}
                  className="h-auto p-0 font-medium hover:bg-transparent"
                >
                  KRW 가격
                  {getSortIcon('price_krw')}
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('volume_24h')}
                  className="h-auto p-0 font-medium hover:bg-transparent"
                >
                  24h 거래량
                  {getSortIcon('volume_24h')}
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('change_24h')}
                  className="h-auto p-0 font-medium hover:bg-transparent"
                >
                  24h 변동률
                  {getSortIcon('change_24h')}
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('kimchi_premium')}
                  className="h-auto p-0 font-medium hover:bg-transparent"
                >
                  김치프리미엄
                  {getSortIcon('kimchi_premium')}
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedCurrencies.map((currency) => (
              <TableRow
                key={currency.symbol}
                className={cn(
                  "cursor-pointer",
                  onRowClick && "hover:bg-muted/50"
                )}
                onClick={() => onRowClick?.(currency)}
              >
                <TableCell className="font-mono font-semibold">
                  {currency.symbol}
                </TableCell>
                <TableCell className="font-medium">
                  {currency.name}
                </TableCell>
                <TableCell className="text-right font-mono">
                  {formatPrice(currency.price_usd, 'USD')}
                </TableCell>
                <TableCell className="text-right font-mono">
                  {formatPrice(currency.price_krw, 'KRW')}
                </TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">
                  {formatVolume(currency.volume_24h)}
                </TableCell>
                <TableCell className="text-right">
                  {formatChange(currency.change_24h)}
                </TableCell>
                <TableCell className="text-right">
                  {formatKimchiPremium(currency.kimchi_premium)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            총 {sortedCurrencies.length}개 중 {((currentPage - 1) * pageSize) + 1}-{Math.min(currentPage * pageSize, sortedCurrencies.length)}개 표시
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              이전
            </Button>
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = Math.max(1, currentPage - 2) + i;
                if (page > totalPages) return null;
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className="w-8 h-8 p-0"
                  >
                    {page}
                  </Button>
                );
              })}
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              다음
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export { CurrencyTable };
export type { CurrencyTableProps };