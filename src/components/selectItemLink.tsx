'use client';

import Link from 'next/link';
import type { ComponentProps, FC } from 'react';

import type { GAItemList, GAListItem } from '@/lib/gtag';
import { gaSelectItem } from '@/lib/gtag';

type Props = ComponentProps<typeof Link> & {
  itemList: GAItemList;
  item: GAListItem;
};

/** A link that reports a GA4 select_item event when clicked */
export const SelectItemLink: FC<Props> = ({ itemList, item, onClick, ...props }) => {
  const handleClick: ComponentProps<typeof Link>['onClick'] = e => {
    gaSelectItem(itemList, item);
    onClick?.(e);
  };

  return <Link {...props} onClick={handleClick} />;
};
