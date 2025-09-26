'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { RefreshCw, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';

interface RefreshButtonProps {
  onRefresh: () => void | Promise<void>;
  loading?: boolean;
  lastUpdated?: Date | null;
  error?: Error | string | null;
  autoRefreshInterval?: number; // in seconds
  disabled?: boolean;
  size?: 'sm' | 'default' | 'lg';
  variant?: 'default' | 'outline' | 'ghost';
  showLastUpdated?: boolean;
  showStatus?: boolean;
  className?: string;
}

/**
 * RefreshButton component handles data refresh with loading states,
 * last update time display, and auto-refresh functionality
 */
export function RefreshButton({
  onRefresh,
  loading = false,
  lastUpdated,
  error,
  autoRefreshInterval,
  disabled = false,
  size = 'default',
  variant = 'outline',
  showLastUpdated = true,
  showStatus = true,
  className
}: RefreshButtonProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeUntilNextRefresh, setTimeUntilNextRefresh] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second for relative time display
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleRefresh = useCallback(async () => {
    if (disabled || loading || isRefreshing) return;

    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  }, [disabled, loading, isRefreshing, onRefresh]);

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefreshInterval || disabled || loading) return;

    const interval = setInterval(() => {
      handleRefresh();
    }, autoRefreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefreshInterval, disabled, loading, handleRefresh]);

  // Countdown for next auto-refresh
  useEffect(() => {
    if (!autoRefreshInterval || !lastUpdated) return;

    const updateCountdown = () => {
      const now = Date.now();
      const lastUpdateTime = new Date(lastUpdated).getTime();
      const nextRefreshTime = lastUpdateTime + (autoRefreshInterval * 1000);
      const timeRemaining = Math.max(0, nextRefreshTime - now);

      setTimeUntilNextRefresh(Math.ceil(timeRemaining / 1000));

      if (timeRemaining <= 0) {
        setTimeUntilNextRefresh(null);
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [autoRefreshInterval, lastUpdated]);

  const getRelativeTime = (date: Date) => {
    const now = currentTime.getTime();
    const then = date.getTime();
    const diff = Math.floor((now - then) / 1000); // in seconds

    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const getStatusIcon = () => {
    if (loading || isRefreshing) {
      return <RefreshCw className="h-4 w-4 animate-spin" />;
    }
    if (error) {
      return <XCircle className="h-4 w-4 text-red-500" />;
    }
    if (lastUpdated) {
      const now = Date.now();
      const lastUpdateTime = new Date(lastUpdated).getTime();
      const timeSinceUpdate = now - lastUpdateTime;

      // Show warning if data is old (more than 5 minutes)
      if (timeSinceUpdate > 5 * 60 * 1000) {
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      }

      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    return <RefreshCw className="h-4 w-4" />;
  };

  const getStatusText = () => {
    if (loading || isRefreshing) return 'Refreshing...';
    if (error) return 'Error occurred';
    if (lastUpdated) {
      const now = Date.now();
      const lastUpdateTime = new Date(lastUpdated).getTime();
      const timeSinceUpdate = now - lastUpdateTime;

      if (timeSinceUpdate > 5 * 60 * 1000) return 'Data may be outdated';
      return 'Up to date';
    }
    return 'Click to refresh';
  };

  const formatLastUpdated = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <div className="flex items-center gap-2">
        <Button
          onClick={handleRefresh}
          disabled={disabled || loading || isRefreshing}
          size={size}
          variant={variant}
          className={cn(
            "transition-all duration-200",
            (loading || isRefreshing) && "animate-pulse"
          )}
        >
          <RefreshCw
            className={cn(
              "h-4 w-4",
              (loading || isRefreshing) && "animate-spin"
            )}
          />
          {(loading || isRefreshing) ? 'Refreshing...' : 'Refresh'}
        </Button>

        {showStatus && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            {getStatusIcon()}
            <span className="hidden sm:inline">{getStatusText()}</span>
          </div>
        )}
      </div>

      {showLastUpdated && (
        <div className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
          {lastUpdated && (
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Last updated: {formatLastUpdated(lastUpdated)}</span>
              <span className="text-muted-foreground/70">
                ({getRelativeTime(lastUpdated)})
              </span>
            </div>
          )}

          {timeUntilNextRefresh !== null && autoRefreshInterval && (
            <div className="flex items-center gap-1 text-muted-foreground/70">
              <RefreshCw className="h-3 w-3" />
              <span>Auto-refresh in {timeUntilNextRefresh}s</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-1 text-red-500 text-xs">
              <XCircle className="h-3 w-3" />
              <span>{typeof error === 'string' ? error : error.message}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default RefreshButton;