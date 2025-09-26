'use client';

import { useState, useEffect } from 'react';
import { useCryptoStore } from '@/stores/crypto-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Settings, Palette, Bell, Globe, Save, RotateCcw, CheckCircle } from 'lucide-react';
import { useTheme } from 'next-themes';

const AVAILABLE_CURRENCIES = [
  'BTC', 'ETH', 'XRP', 'SOL', 'ADA', 'DOT', 'AVAX', 'LINK', 'UNI', 'MATIC',
  'ATOM', 'FIL', 'TRX', 'ETC', 'BCH', 'LTC', 'EOS', 'BSV', 'XLM', 'NEO'
];

const REFRESH_INTERVALS = [
  { value: 10000, label: '10초' },
  { value: 30000, label: '30초' },
  { value: 60000, label: '1분' },
  { value: 300000, label: '5분' },
];

const ALERT_THRESHOLDS = [
  { value: 1, label: '1%' },
  { value: 3, label: '3%' },
  { value: 5, label: '5%' },
  { value: 10, label: '10%' },
];

export function SettingsPage() {
  const { selectedCurrencies, setSelectedCurrencies } = useCryptoStore();
  const { theme, setTheme } = useTheme();

  const [settings, setSettings] = useState({
    refreshInterval: 30000,
    alertThreshold: 5,
    enableNotifications: true,
    autoRefresh: true,
    preferredExchange: 'both',
    displayCurrency: 'USD',
    compactView: false,
    showPercentageChange: true,
  });

  const [savedMessage, setSavedMessage] = useState(false);

  // 로컬 스토리지에서 설정 로드
  useEffect(() => {
    const savedSettings = localStorage.getItem('app-settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  // 설정 저장
  const saveSettings = () => {
    localStorage.setItem('app-settings', JSON.stringify(settings));
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  // 설정 초기화
  const resetSettings = () => {
    const defaultSettings = {
      refreshInterval: 30000,
      alertThreshold: 5,
      enableNotifications: true,
      autoRefresh: true,
      preferredExchange: 'both',
      displayCurrency: 'USD',
      compactView: false,
      showPercentageChange: true,
    };
    setSettings(defaultSettings);
    setSelectedCurrencies(['BTC', 'ETH', 'XRP', 'SOL']);
    localStorage.removeItem('app-settings');
  };

  // 통화 선택/해제
  const toggleCurrency = (currency: string) => {
    const newSelectedCurrencies = selectedCurrencies.includes(currency)
      ? selectedCurrencies.filter(c => c !== currency)
      : [...selectedCurrencies, currency];

    setSelectedCurrencies(newSelectedCurrencies);
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Settings className="h-8 w-8" />
            설정
          </h1>
          <p className="text-muted-foreground">
            앱 환경설정 및 개인화 옵션
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedMessage && (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">저장되었습니다</span>
            </div>
          )}
          <Button onClick={resetSettings} variant="outline" size="sm">
            <RotateCcw className="h-4 w-4 mr-2" />
            초기화
          </Button>
          <Button onClick={saveSettings} size="sm">
            <Save className="h-4 w-4 mr-2" />
            저장
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">일반</TabsTrigger>
          <TabsTrigger value="currencies">통화 선택</TabsTrigger>
          <TabsTrigger value="alerts">알림</TabsTrigger>
          <TabsTrigger value="display">화면 표시</TabsTrigger>
        </TabsList>

        {/* 일반 설정 */}
        <TabsContent value="general">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  업데이트 설정
                </CardTitle>
                <CardDescription>
                  데이터 새로고침 및 자동 업데이트 설정
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="auto-refresh">자동 새로고침</Label>
                  <Switch
                    id="auto-refresh"
                    checked={settings.autoRefresh}
                    onCheckedChange={(checked) =>
                      setSettings(prev => ({ ...prev, autoRefresh: checked }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>새로고침 주기</Label>
                  <Select
                    value={settings.refreshInterval.toString()}
                    onValueChange={(value) =>
                      setSettings(prev => ({ ...prev, refreshInterval: parseInt(value) }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REFRESH_INTERVALS.map(interval => (
                        <SelectItem key={interval.value} value={interval.value.toString()}>
                          {interval.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>선호 거래소</Label>
                  <Select
                    value={settings.preferredExchange}
                    onValueChange={(value) =>
                      setSettings(prev => ({ ...prev, preferredExchange: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="both">모든 거래소</SelectItem>
                      <SelectItem value="binance">Binance 우선</SelectItem>
                      <SelectItem value="upbit">Upbit 우선</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  테마 설정
                </CardTitle>
                <CardDescription>
                  다크 모드 및 외관 설정
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>테마</Label>
                  <Select value={theme} onValueChange={setTheme}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">라이트</SelectItem>
                      <SelectItem value="dark">다크</SelectItem>
                      <SelectItem value="system">시스템 설정</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 통화 선택 */}
        <TabsContent value="currencies">
          <Card>
            <CardHeader>
              <CardTitle>관심 암호화폐 선택</CardTitle>
              <CardDescription>
                대시보드에 표시할 암호화폐를 선택하세요. (최대 10개 권장)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>선택된 통화: {selectedCurrencies.length}개</span>
                  {selectedCurrencies.length > 10 && (
                    <Badge variant="outline" className="text-orange-600 border-orange-600">
                      성능을 위해 10개 이하 권장
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                  {AVAILABLE_CURRENCIES.map(currency => (
                    <div
                      key={currency}
                      onClick={() => toggleCurrency(currency)}
                      className={`cursor-pointer rounded-lg border p-3 text-center transition-colors hover:bg-muted ${
                        selectedCurrencies.includes(currency)
                          ? 'border-primary bg-primary/5'
                          : 'border-border'
                      }`}
                    >
                      <Badge
                        variant={selectedCurrencies.includes(currency) ? "default" : "outline"}
                        className="w-full"
                      >
                        {currency}
                      </Badge>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label className="text-sm font-medium">빠른 선택</Label>
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCurrencies(['BTC', 'ETH', 'XRP', 'SOL'])}
                    >
                      주요 4개
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCurrencies(['BTC', 'ETH', 'XRP', 'SOL', 'ADA', 'DOT', 'AVAX', 'LINK'])}
                    >
                      Top 8
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCurrencies([])}
                    >
                      모두 해제
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 알림 설정 */}
        <TabsContent value="alerts">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                알림 설정
              </CardTitle>
              <CardDescription>
                김치 프리미엄 임계값 및 알림 옵션 설정
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="notifications">알림 사용</Label>
                <Switch
                  id="notifications"
                  checked={settings.enableNotifications}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({ ...prev, enableNotifications: checked }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>알림 임계값</Label>
                <Select
                  value={settings.alertThreshold.toString()}
                  onValueChange={(value) =>
                    setSettings(prev => ({ ...prev, alertThreshold: parseFloat(value) }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALERT_THRESHOLDS.map(threshold => (
                      <SelectItem key={threshold.value} value={threshold.value.toString()}>
                        {threshold.label} 이상
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  김치 프리미엄이 설정된 값 이상일 때 알림을 받습니다.
                </p>
              </div>

              <Alert>
                <Bell className="h-4 w-4" />
                <AlertDescription>
                  브라우저 알림을 받으려면 알림 권한을 허용해주세요.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 화면 표시 설정 */}
        <TabsContent value="display">
          <Card>
            <CardHeader>
              <CardTitle>화면 표시 설정</CardTitle>
              <CardDescription>
                UI 표시 방식 및 데이터 형식 설정
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>표시 통화</Label>
                <Select
                  value={settings.displayCurrency}
                  onValueChange={(value) =>
                    setSettings(prev => ({ ...prev, displayCurrency: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="KRW">KRW (₩)</SelectItem>
                    <SelectItem value="BOTH">USD & KRW</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="compact-view">컴팩트 뷰</Label>
                <Switch
                  id="compact-view"
                  checked={settings.compactView}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({ ...prev, compactView: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="percentage-change">24시간 변동률 표시</Label>
                <Switch
                  id="percentage-change"
                  checked={settings.showPercentageChange}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({ ...prev, showPercentageChange: checked }))
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}