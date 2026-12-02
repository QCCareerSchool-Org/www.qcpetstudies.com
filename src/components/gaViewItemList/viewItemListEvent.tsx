'use client';

import type { FC } from 'react';
import { useEffect, useRef } from 'react';

import type { GAItemList, GAListItem } from '@/lib/gtag';
import { gaViewItemList } from '@/lib/gtag';

interface Props {
  itemList: GAItemList;
  items: GAListItem[];
}

export const ViewItemListEvent: FC<Props> = ({ itemList, items }) => {
  const effectCalled = useRef(false);

  useEffect(() => {
    if (effectCalled.current) {
      return;
    }
    effectCalled.current = true;
    gaViewItemList(itemList, items);
  }, [ itemList, items ]);

  return null;
};
