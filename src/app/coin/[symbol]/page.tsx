'use client';

import { useParams } from 'next/navigation';
import { Suspense } from 'react';
import { CoinDetail } from '@/components/pages/CoinDetail';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function CoinDetailPage() {
  const params = useParams();
  const symbol = params.symbol as string;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <Suspense fallback={<div>Loading...</div>}>
          <CoinDetail symbol={symbol.toUpperCase()} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}