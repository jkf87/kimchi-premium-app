"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Moon,
  Sun,
  Settings,
  TrendingUp,
  Bell,
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onDarkModeToggle?: (isDark: boolean) => void;
  onSettingsClick?: () => void;
  onNotificationsClick?: () => void;
  isDarkMode?: boolean;
  className?: string;
  showMobileMenu?: boolean;
  onMobileMenuToggle?: (show: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({
  onDarkModeToggle,
  onSettingsClick,
  onNotificationsClick,
  isDarkMode = false,
  className,
  showMobileMenu = false,
  onMobileMenuToggle,
}) => {
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);

    // Update time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleDarkModeToggle = (checked: boolean) => {
    onDarkModeToggle?.(checked);
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    }).format(date);
  };

  if (!mounted) {
    return (
      <header className={cn("sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60", className)}>
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="h-8 w-32 bg-muted animate-pulse rounded" />
          </div>
          <div className="flex items-center space-x-4">
            <div className="h-8 w-8 bg-muted animate-pulse rounded" />
            <div className="h-8 w-8 bg-muted animate-pulse rounded" />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={cn(
      "sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
      className
    )}>
      <div className="container flex h-16 items-center justify-between">
        {/* Left section - Logo and Title */}
        <div className="flex items-center space-x-4">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => onMobileMenuToggle?.(!showMobileMenu)}
          >
            {showMobileMenu ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>

          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                김치프리미엄
              </h1>
              <p className="text-xs text-muted-foreground -mt-1">
                실시간 암호화폐 차익거래 모니터링
              </p>
            </div>
            <div className="sm:hidden">
              <h1 className="text-lg font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                김프
              </h1>
            </div>
          </div>
        </div>

        {/* Center section - Time and Status (hidden on mobile) */}
        <div className="hidden lg:flex items-center space-x-6">
          <div className="text-center">
            <div className="text-2xl font-mono font-bold">
              {formatTime(currentTime)}
            </div>
            <div className="text-xs text-muted-foreground">
              {formatDate(currentTime)}
            </div>
          </div>

          {/* Live indicator */}
          <div className="flex items-center space-x-2 px-3 py-1 bg-green-500/10 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs font-medium text-green-600">LIVE</span>
          </div>
        </div>

        {/* Right section - Controls */}
        <div className="flex items-center space-x-2">
          {/* Time for mobile */}
          <div className="lg:hidden flex flex-col items-end mr-2">
            <div className="text-sm font-mono font-bold">
              {formatTime(currentTime)}
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-green-600">LIVE</span>
            </div>
          </div>

          {/* Dark mode toggle */}
          <div className="flex items-center space-x-2">
            <Sun className={cn(
              "h-4 w-4 transition-all",
              isDarkMode ? "text-muted-foreground" : "text-yellow-500"
            )} />
            <Switch
              checked={isDarkMode}
              onCheckedChange={handleDarkModeToggle}
              className="data-[state=checked]:bg-slate-800 data-[state=unchecked]:bg-yellow-200"
            />
            <Moon className={cn(
              "h-4 w-4 transition-all",
              isDarkMode ? "text-blue-400" : "text-muted-foreground"
            )} />
          </div>

          {/* Notifications button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onNotificationsClick}
            className="relative"
          >
            <Bell className="h-4 w-4" />
            <span className="sr-only">알림</span>
            {/* Notification badge - could be dynamic */}
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
          </Button>

          {/* Settings button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onSettingsClick}
          >
            <Settings className="h-4 w-4" />
            <span className="sr-only">설정</span>
          </Button>
        </div>
      </div>

      {/* Mobile live indicator bar */}
      <div className="lg:hidden border-t bg-green-50 dark:bg-green-950/20">
        <div className="container">
          <div className="flex items-center justify-center py-2">
            <div className="flex items-center space-x-2 text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium">실시간 업데이트 중</span>
              <span className="text-xs text-muted-foreground ml-2">
                {formatDate(currentTime)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export { Header };
export type { HeaderProps };