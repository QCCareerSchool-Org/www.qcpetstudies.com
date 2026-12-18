import type { FC } from 'react';

import { ChristmasSection2025 } from '@/components/promos/christmas2025';
import type { CourseCode } from '@/domain/courseCode';
import { december23 } from '@/periods';

interface Props {
  date: number;
  countryCode: string;
  courseCode: CourseCode;
}

export const CurrentPromotion: FC<Props> = ({ date, countryCode }) => {
  if (december23.contains(date)) {
    return <ChristmasSection2025 countryCode={countryCode} />;
  }
};
