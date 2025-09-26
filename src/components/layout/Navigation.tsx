"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Home,
  TrendingUp,
  Settings,
  BarChart3,
  Bell,
  History,
  Calculator,
  HelpCircle,
  ChevronDown,
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  external?: boolean;
  children?: NavigationItem[];
}

interface NavigationProps {
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
  variant?: 'sidebar' | 'horizontal' | 'mobile';
}

const navigationItems: NavigationItem[] = [
  {
    id: 'home',
    label: '홈',
    href: '/',
    icon: Home,
  },
  {
    id: 'kimchi-premium',
    label: '김치프리미엄',
    href: '/kimchi',
    icon: TrendingUp,
    badge: 'HOT',
    children: [
      {
        id: 'kimchi-overview',
        label: '전체 현황',
        href: '/kimchi',
        icon: BarChart3,
      },
      {
        id: 'kimchi-comparison',
        label: '거래소 비교',
        href: '/kimchi/comparison',
        icon: Calculator,
      },
      {
        id: 'kimchi-history',
        label: '과거 데이터',
        href: '/kimchi/history',
        icon: History,
      },
    ],
  },
  {
    id: 'alerts',
    label: '알림',
    href: '/alerts',
    icon: Bell,
    badge: 3,
  },
  {
    id: 'settings',
    label: '설정',
    href: '/settings',
    icon: Settings,
  },
  {
    id: 'help',
    label: '도움말',
    href: '/help',
    icon: HelpCircle,
  },
];

const Navigation: React.FC<NavigationProps> = ({
  isOpen = true,
  onClose,
  className,
  variant = 'sidebar',
}) => {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<string[]>(['kimchi-premium']);

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const isItemActive = (item: NavigationItem): boolean => {
    if (item.href === pathname) return true;
    if (item.children) {
      return item.children.some(child => child.href === pathname);
    }
    return false;
  };

  const renderBadge = (badge?: string | number) => {
    if (!badge) return null;

    if (typeof badge === 'number') {
      return (
        <Badge variant="destructive" className="ml-auto text-xs">
          {badge > 99 ? '99+' : badge}
        </Badge>
      );
    }

    return (
      <Badge variant="secondary" className="ml-auto text-xs">
        {badge}
      </Badge>
    );
  };

  const renderNavigationItem = (item: NavigationItem, depth: number = 0) => {
    const isActive = isItemActive(item);
    const isExpanded = expandedItems.includes(item.id);
    const hasChildren = item.children && item.children.length > 0;

    const itemContent = (
      <div className={cn(
        "flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors",
        "hover:bg-accent hover:text-accent-foreground",
        depth > 0 && "ml-4 pl-4 border-l border-border",
        isActive && "bg-accent text-accent-foreground",
        variant === 'horizontal' && "px-4 py-2"
      )}>
        <item.icon className={cn("h-4 w-4", hasChildren ? "mr-2" : "mr-3")} />
        <span className={cn("flex-1", variant === 'horizontal' && "hidden sm:inline")}>
          {item.label}
        </span>
        {renderBadge(item.badge)}
        {item.external && (
          <ExternalLink className="h-3 w-3 ml-2 opacity-60" />
        )}
        {hasChildren && (
          <ChevronDown className={cn(
            "h-4 w-4 ml-2 transition-transform",
            isExpanded && "rotate-180"
          )} />
        )}
      </div>
    );

    const itemElement = (
      <div key={item.id} className="space-y-1">
        {item.external ? (
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            {itemContent}
          </a>
        ) : hasChildren ? (
          <Button
            variant="ghost"
            className="w-full justify-start p-0 h-auto hover:bg-transparent"
            onClick={() => toggleExpanded(item.id)}
          >
            {itemContent}
          </Button>
        ) : (
          <Link href={item.href}>
            <Button
              variant="ghost"
              className="w-full justify-start p-0 h-auto hover:bg-transparent"
              onClick={onClose}
            >
              {itemContent}
            </Button>
          </Link>
        )}

        {/* Render children */}
        {hasChildren && isExpanded && (
          <div className="space-y-1">
            {item.children!.map(child => renderNavigationItem(child, depth + 1))}
          </div>
        )}
      </div>
    );

    return itemElement;
  };

  if (variant === 'horizontal') {
    return (
      <nav className={cn("flex items-center space-x-2 overflow-x-auto", className)}>
        {navigationItems.map(item => (
          <div key={item.id} className="flex-shrink-0">
            {renderNavigationItem(item)}
          </div>
        ))}
      </nav>
    );
  }

  if (variant === 'mobile') {
    if (!isOpen) return null;

    return (
      <div className={cn("fixed inset-0 z-50 md:hidden", className)}>
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Mobile menu */}
        <div className="fixed left-0 top-0 bottom-0 w-80 bg-background border-r shadow-lg">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">메뉴</h2>
              <Button variant="ghost" size="sm" onClick={onClose}>
                ×
              </Button>
            </div>

            {/* Navigation items */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-2">
                {navigationItems.map(item => renderNavigationItem(item))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t">
              <div className="text-xs text-muted-foreground text-center">
                김치프리미엄 모니터 v1.0.0
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default sidebar variant
  return (
    <nav className={cn(
      "flex flex-col w-64 h-full bg-background border-r",
      !isOpen && "w-16",
      className
    )}>
      {/* Navigation header */}
      <div className="p-4 border-b">
        <div className={cn(
          "transition-opacity duration-200",
          !isOpen && "opacity-0"
        )}>
          <h2 className="text-lg font-semibold text-foreground">메뉴</h2>
          <p className="text-xs text-muted-foreground">
            실시간 암호화폐 모니터링
          </p>
        </div>
      </div>

      {/* Navigation items */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className={cn(
          "space-y-2 transition-opacity duration-200",
          !isOpen && "opacity-0"
        )}>
          {navigationItems.map(item => renderNavigationItem(item))}
        </div>

        {/* Collapsed state icons */}
        {!isOpen && (
          <div className="space-y-2">
            {navigationItems.map(item => (
              <div key={item.id} className="flex justify-center">
                <Link href={item.href}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-8 h-8 p-0 relative"
                    title={item.label}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.badge && typeof item.badge === 'number' && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                        {item.badge > 9 ? '9+' : item.badge}
                      </div>
                    )}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t">
        <div className={cn(
          "transition-opacity duration-200",
          !isOpen && "opacity-0"
        )}>
          <div className="text-xs text-muted-foreground text-center space-y-1">
            <div>김치프리미엄 모니터</div>
            <div>v1.0.0</div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export { Navigation };
export type { NavigationProps, NavigationItem };