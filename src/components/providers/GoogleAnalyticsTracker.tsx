'use client';

import { useEffect, useRef, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { isNonProductionHostname } from '@/lib/analytics/telemetryGuard';

function GAPageTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isNonProductionHostname(window.location.hostname)) return;
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
    if (!gaId) return;

    const globalWindow = window as unknown as {
      gtag?: (...args: unknown[]) => void;
      dataLayer?: unknown[];
    };
    const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '');

    if (typeof globalWindow.gtag === 'function') {
      globalWindow.gtag('event', 'page_view', {
        page_path: url,
        page_location: window.location.href,
      });
    } else if (Array.isArray(globalWindow.dataLayer)) {
      globalWindow.dataLayer.push([
        'event',
        'page_view',
        { page_path: url, page_location: window.location.href },
      ]);
    }
  }, [pathname, searchParams]);

  return null;
}

export function GoogleAnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <GAPageTracker />
    </Suspense>
  );
}
