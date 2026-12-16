'use client';

import type { ChangeEvent, FC } from 'react';
import { useState } from 'react';

import { BrevoForm } from '@/components/brevoForm';
import type { CourseCode } from '@/domain/courseCode';

interface FormFields {
  successLocation: string;
  brevoListId: number;
  brevoEmailTemplateId: number;
  telephoneListId: number;
}

const formFieldsDictionary: Record<string, FormFields> = {
  dg: {
    successLocation: `${process.env.NEXT_PUBLIC_HOST ?? 'https://www.qcpetstudies.com'}/thank-you-dog-grooming-course-preview`,
    brevoListId: 31,
    brevoEmailTemplateId: 1660,
    telephoneListId: 55,
  },
  dt: {
    successLocation: `${process.env.NEXT_PUBLIC_HOST ?? 'https://www.qcpetstudies.com'}/thank-you-dog-training-course-preview`,
    brevoListId: 30,
    brevoEmailTemplateId: 1635,
    telephoneListId: 57,
  },
} as const;

interface Props {
  buttonText?: string;
  buttonClassName?: string;
  placeholders?: boolean;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  msclkid?: string;
  sessionAttributes?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  referrer: string | null;
  countryCode?: string | null;
}

export const MultiCourseBrevoForm: FC<Props> = props => {
  const [ course, setCourse ] = useState<CourseCode>('dg');
  const [ formFields, setFormFields ] = useState<FormFields>(formFieldsDictionary.dg);

  const handleCourseChange = (e: ChangeEvent<HTMLInputElement>, courseCode: CourseCode): void => {
    if (Object.hasOwn(formFieldsDictionary, courseCode)) {
      setCourse(courseCode);
      setFormFields(formFieldsDictionary[courseCode]);
    }
  };

  return (
    <BrevoForm
      onCourseChange={handleCourseChange}
      successLocation={formFields.successLocation}
      listId={formFields.brevoListId}
      telephoneListId={formFields.telephoneListId}
      emailTemplateId={formFields.brevoEmailTemplateId}
      gclid={props.gclid}
      gbraid={props.gbraid}
      wbraid={props.wbraid}
      msclkid={props.msclkid}
      sessionAttributes={props.sessionAttributes}
      utmSource={props.utmSource}
      utmMedium={props.utmMedium}
      utmCampaign={props.utmCampaign}
      utmContent={props.utmContent}
      utmTerm={props.utmTerm}
      placeholders={props.placeholders}
      courseCodes={[ course ]}
      referrer={props.referrer}
      countryCode={props.countryCode}
    />
  );
};
