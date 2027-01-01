'use client';

import { Suspense } from 'react';

import KidsBrowse from '@/components/KidsBrowse';
import PageLayout from '@/components/PageLayout';

function KidsPageClient() {
  return (
    <PageLayout activePath='/kids'>
      <KidsBrowse />
    </PageLayout>
  );
}

export default function KidsPage() {
  return (
    <Suspense>
      <KidsPageClient />
    </Suspense>
  );
}
