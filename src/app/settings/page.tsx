'use client';

import { Suspense } from 'react';
import { SettingsPage } from '@/components/pages/SettingsPage';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function Settings() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <Suspense fallback={<div>Loading...</div>}>
          <SettingsPage />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}