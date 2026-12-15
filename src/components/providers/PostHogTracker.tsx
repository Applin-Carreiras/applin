'use client';

import { useEffect, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { capturePostHogEvent, isInternalHost, rememberEditorialPath } from '@/lib/analytics/posthog';

function PostHogRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (process.env.NODE_ENV === 'development') return;
    if (isInternalHost(window.location.hostname)) return;

    rememberEditorialPath(pathname);

    const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (!posthogKey) return;

    const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '');
    capturePostHogEvent('$pageview', {
      $current_url: window.location.href,
      page_path: url,
      page_title: document.title,
    });
  }, [pathname, searchParams]);

  return null;
}

export function PostHogTracker() {
  if (process.env.NODE_ENV === 'development') return null;

  return (
    <Suspense fallback={null}>
      <PostHogRouteTracker />
    </Suspense>
  );
}
