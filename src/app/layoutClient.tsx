'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import type { FC } from 'react';
import { useEffect, useRef } from 'react';

import { gaAdsHistoryPageView } from '@/lib/gtag';
import { resetOptInMonster } from '@/lib/optInMonster';

export const LayoutClient: FC = () => {
  const countRef = useRef(0);
  const previousUrlRef = useRef<string>(undefined);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (countRef.current > 0) { // don't run the first time because it's already being tracked in the snippet
      resetOptInMonster();
      gaAdsHistoryPageView(previousUrlRef.current);
    }

    countRef.current++;
    previousUrlRef.current = window.location.href;
  }, [ pathname, searchParams ]);
  return null;
};
