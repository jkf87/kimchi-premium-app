"use client";

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Github,
  Twitter,
  Mail,
  ExternalLink,
  Heart,
  Shield,
  TrendingUp,
  Globe,
  Coffee,
  Users
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FooterProps {
  className?: string;
  variant?: 'full' | 'minimal';
  showSocialLinks?: boolean;
  showDisclaimer?: boolean;
}

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

const footerSections: FooterSection[] = [
  {
    title: '서비스',
    links: [
      { label: '김치프리미엄', href: '/kimchi' },
      { label: '거래소 비교', href: '/kimchi/comparison' },
      { label: '과거 데이터', href: '/kimchi/history' },
      { label: '알림 설정', href: '/alerts' },
    ],
  },
  {
    title: '리소스',
    links: [
      { label: '사용법', href: '/help' },
      { label: 'API 문서', href: '/docs/api', external: true },
      { label: '블로그', href: '/blog' },
      { label: 'FAQ', href: '/faq' },
    ],
  },
  {
    title: '회사',
    links: [
      { label: '소개', href: '/about' },
      { label: '연락처', href: '/contact' },
      { label: '개인정보처리방침', href: '/privacy' },
      { label: '서비스약관', href: '/terms' },
    ],
  },
  {
    title: '데이터 제공',
    links: [
      { label: 'Binance', href: 'https://binance.com', external: true },
      { label: 'Upbit', href: 'https://upbit.com', external: true },
      { label: '환율 API', href: '/docs/exchange-rates', external: true },
    ],
  },
];

const socialLinks = [
  {
    name: 'GitHub',
    href: 'https://github.com/kimchi-premium',
    icon: Github,
  },
  {
    name: 'Twitter',
    href: 'https://twitter.com/kimchi-premium',
    icon: Twitter,
  },
  {
    name: 'Email',
    href: 'mailto:contact@kimchi-premium.com',
    icon: Mail,
  },
];

const Footer: React.FC<FooterProps> = ({
  className,
  variant = 'full',
  showSocialLinks = true,
  showDisclaimer = true,
}) => {
  const currentYear = new Date().getFullYear();

  const renderLink = (link: FooterLink) => {
    const linkContent = (
      <span className="text-sm text-muted-foreground hover:text-foreground transition-colors">
        {link.label}
        {link.external && <ExternalLink className="inline h-3 w-3 ml-1" />}
      </span>
    );

    if (link.external) {
      return (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          {linkContent}
        </a>
      );
    }

    return (
      <Link key={link.href} href={link.href}>
        {linkContent}
      </Link>
    );
  };

  if (variant === 'minimal') {
    return (
      <footer className={cn(
        "border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className
      )}>
        <div className="container py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-2 sm:space-y-0">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-orange-500" />
              <span className="text-sm text-muted-foreground">
                © {currentYear} 김치프리미엄. All rights reserved.
              </span>
            </div>

            {showSocialLinks && (
              <div className="flex items-center space-x-2">
                {socialLinks.map(social => (
                  <Button
                    key={social.name}
                    variant="ghost"
                    size="sm"
                    asChild
                    className="h-8 w-8 p-0"
                  >
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={social.name}
                    >
                      <social.icon className="h-4 w-4" />
                    </a>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className={cn(
      "border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
      className
    )}>
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand section */}
          <div className="lg:col-span-1 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  김치프리미엄
                </h3>
                <p className="text-xs text-muted-foreground -mt-1">
                  실시간 모니터링
                </p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed">
              암호화폐 김치프리미엄을 실시간으로 추적하고 분석하여
              투자 기회를 발견하세요.
            </p>

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="text-xs">
                <Globe className="h-3 w-3 mr-1" />
                실시간 데이터
              </Badge>
              <Badge variant="outline" className="text-xs">
                <Shield className="h-3 w-3 mr-1" />
                안전한 분석
              </Badge>
            </div>
          </div>

          {/* Footer sections */}
          {footerSections.map(section => (
            <div key={section.title} className="space-y-4">
              <h4 className="text-sm font-semibold text-foreground">
                {section.title}
              </h4>
              <ul className="space-y-2">
                {section.links.map(link => (
                  <li key={link.href}>
                    {renderLink(link)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Disclaimer */}
        {showDisclaimer && (
          <div className="mt-12 pt-8 border-t">
            <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Shield className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-800 dark:text-yellow-200">
                  <p className="font-medium mb-1">투자 위험 고지</p>
                  <p className="text-xs leading-relaxed">
                    본 서비스에서 제공하는 정보는 참고용이며, 투자 권유나 매매 추천이 아닙니다.
                    암호화폐 투자는 높은 위험성을 수반하므로 신중한 판단이 필요합니다.
                    모든 투자 결정에 대한 책임은 투자자 본인에게 있습니다.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom section */}
        <div className="mt-12 pt-8 border-t">
          <div className="flex flex-col lg:flex-row items-center justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <p className="text-sm text-muted-foreground">
                © {currentYear} 김치프리미엄. All rights reserved.
              </p>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                  <Users className="h-3 w-3" />
                  <span>1,247+ 사용자</span>
                </div>

                <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                  <Heart className="h-3 w-3 text-red-500" />
                  <span>Made in Seoul</span>
                </div>
              </div>
            </div>

            {/* Social links and support */}
            <div className="flex items-center space-x-4">
              {showSocialLinks && (
                <div className="flex items-center space-x-2">
                  {socialLinks.map(social => (
                    <Button
                      key={social.name}
                      variant="ghost"
                      size="sm"
                      asChild
                      className="h-8 w-8 p-0 hover:bg-accent"
                    >
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={social.name}
                      >
                        <social.icon className="h-4 w-4" />
                      </a>
                    </Button>
                  ))}
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                asChild
                className="text-xs"
              >
                <a
                  href="https://buymeacoffee.com/kimchi-premium"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Coffee className="h-3 w-3 mr-2" />
                  후원하기
                </a>
              </Button>
            </div>
          </div>

          {/* Version and status */}
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center space-x-4">
              <span>버전 1.0.0</span>
              <span>•</span>
              <span>마지막 업데이트: {new Date().toLocaleDateString('ko-KR')}</span>
            </div>

            <div className="flex items-center space-x-2 mt-2 sm:mt-0">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span>서비스 정상 운영중</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export { Footer };
export type { FooterProps };