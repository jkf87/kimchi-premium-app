'use client';

import { Suspense } from 'react';
import { MainDashboard } from '@/components/pages/MainDashboard';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <Suspense fallback={<div>Loading...</div>}>
          <MainDashboard />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
