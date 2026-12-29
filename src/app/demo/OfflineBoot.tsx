'use client';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import type { ForceState } from './DemoTypes';

/**
 * Invisible component — mounts inside a Suspense boundary in DemoPage.
 * If ?offline=1 is present in the URL it fires onOffline() once on mount,
 * booting the pre-recorded canonical Ramesh Kumar script automatically.
 * Zero UI — renders nothing.
 */
export default function OfflineBoot({ onOffline, onPath }: { onOffline: () => void; onPath: (path: ForceState) => void }) {
  const searchParams = useSearchParams();
  const started = useRef(false);
  useEffect(() => {
    const path = searchParams.get('path');
    if (path === 'review') onPath('FRAUD_REVIEW');
    else if (path === 'rejected') onPath('REJECTED');
    else if (path === 'normal') onPath('');
    if (!started.current && searchParams.get('offline') === '1') {
      started.current = true;
      onOffline();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // fire once on mount only
  return null;
}
