'use client';

import { Suspense } from 'react';
import { KimchiPremiumPage } from '@/components/pages/KimchiPremiumPage';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function KimchiPremium() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <Suspense fallback={<div>Loading...</div>}>
          <KimchiPremiumPage />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}