import type { FC } from 'react';

import { ViewItemListEvent } from './viewItemListEvent';
import type { CourseCode } from '@/domain/courseCode';
import { getCourseName } from '@/domain/courseCode';
import type { GAItemList, GAListItem } from '@/lib/gtag';

interface Props {
  itemList: GAItemList;
  /** The courses in the order they're displayed */
  courseCodes: readonly CourseCode[];
}

export const GAViewItemList: FC<Props> = ({ itemList, courseCodes }) => {
  const items = courseCodes.map((c, index): GAListItem => ({
    item_id: c, // eslint-disable-line camelcase
    item_name: getCourseName(c), // eslint-disable-line camelcase
    index,
  }));

  return <ViewItemListEvent itemList={itemList} items={items} />;
};
