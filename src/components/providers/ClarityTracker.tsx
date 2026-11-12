'use client';

import { useEffect, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { isInternalHost, setClarityTag } from '@/lib/analytics/clarity';

function ClarityRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (process.env.NODE_ENV === 'development') return;
    if (isInternalHost(window.location.hostname)) return;

    const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
    if (!projectId) return;

    const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '');
    setClarityTag('page_path', url);
  }, [pathname, searchParams]);

  return null;
}

export function ClarityTracker() {
  if (process.env.NODE_ENV === 'development') return null;

  return (
    <Suspense fallback={null}>
      <ClarityRouteTracker />
    </Suspense>
  );
}
