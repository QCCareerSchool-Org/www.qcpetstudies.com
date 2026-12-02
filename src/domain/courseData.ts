import type { CourseCode } from './courseCode';

export interface GoogleAdsCourseData {
  /** Maximum 25 characters */
  programName: string;
  /** Maximum 25 characters */
  programDescription: string;
  imageUrl: string;
  /** Maximum 25 characters */
  areaOfStudy?: string;
  contextualKeywords?: string[];
}

interface CourseData {
  name: string;
  url: string;
  description: string;
  certification: string | undefined;
  subjects: string[] | undefined;
  workload: string | undefined;
  googleAds?: GoogleAdsCourseData;
}

const baseUrl = 'https://www.qcpetstudies.com';

export const dataMap: Readonly<Record<CourseCode, CourseData>> = {
  dg: {
    name: 'Dog Grooming',
    url: `${baseUrl}/certification-courses/dog-grooming`,
    description: 'Learn professional dog grooming from basic care to advanced breed styling, gain hands-on experience, and build a successful grooming business.',
    certification: 'International Dog Grooming Professional™',
    subjects: undefined,
    workload: undefined,
    googleAds: {
      programName: 'Dog Grooming',
      programDescription: 'Become a Pro Dog Groomer',
      imageUrl: `${baseUrl}/images/google-ads/dg.jpg`,
      areaOfStudy: 'Dog Grooming',
      contextualKeywords: [
        'dog grooming',
        'dog grooming courses',
        'dog grooming certification',
        'online dog grooming school',
        'professional dog groomer',
        'pet grooming',
        'dog grooming career',
        'dog grooming business',
        'become a dog groomer',
      ],
    },
  },
  dt: {
    name: 'Dog Training',
    url: `${baseUrl}/certification-courses/dog-training`,
    description: 'Learn science-based dog training techniques to teach new behaviors, correct problem habits, and build a successful dog training career.',
    certification: 'International Dog Training Professional™',
    subjects: undefined,
    workload: undefined,
    googleAds: {
      programName: 'Dog Training',
      programDescription: 'Become a Pro Dog Trainer',
      imageUrl: `${baseUrl}/images/google-ads/dt.jpg`,
      areaOfStudy: 'Dog Training',
      contextualKeywords: [
        'dog training',
        'dog training courses',
        'dog training certification',
        'online dog training school',
        'professional dog trainer',
        'obedience training',
        'dog training career',
        'dog training business',
        'become a dog trainer',
      ],
    },
  },
  fa: {
    name: 'First Aid',
    url: `${baseUrl}/certification-courses/first-aid`,
    description: 'Learn how to create a safe environment and how to respond to emergencies. The First Aid for Groomers course is for new and experienced groomers alike!',
    certification: undefined,
    subjects: undefined,
    workload: undefined,
    googleAds: {
      programName: 'Pet First Aid',
      programDescription: 'Keep Dogs Safe & Healthy',
      imageUrl: `${baseUrl}/images/google-ads/fa.jpg`,
      areaOfStudy: 'Pet Care',
      contextualKeywords: [
        'pet first aid',
        'dog first aid',
        'pet first aid course',
        'pet first aid certification',
        'first aid for groomers',
        'dog cpr',
        'pet emergency care',
        'pet safety',
      ],
    },
  },
  dc: {
    name: 'Dog Behaviour',
    url: `${baseUrl}/certification-courses/dog-behavior`,
    description: 'Advance your dog training skills by learning to address anxiety, phobias, reactivity, and aggression through specialized behavior modification techniques.',
    certification: 'International Dog Behavior Specialist™',
    subjects: undefined,
    workload: undefined,
    googleAds: {
      programName: 'Dog Behavior',
      programDescription: 'Master Dog Behavior',
      imageUrl: `${baseUrl}/images/google-ads/dc.jpg`,
      areaOfStudy: 'Dog Behavior',
      contextualKeywords: [
        'dog behavior',
        'dog behavior courses',
        'dog behavior certification',
        'canine behavior',
        'dog behaviorist',
        'behavior modification',
        'dog reactivity',
        'dog aggression',
        'dog anxiety',
      ],
    },
  },
  ds: {
    name: 'Breed Styling',
    url: `${baseUrl}/certification-courses/breed-styling`,
    description: 'If you\'re already a professional dog groomer, the breed styling workshop will take your grooming skills to the next level. Start today!',
    certification: 'International Dog Grooming Professional™',
    subjects: undefined,
    workload: undefined,
    googleAds: {
      programName: 'Breed Styling',
      programDescription: 'Master Breed Grooming',
      imageUrl: `${baseUrl}/images/google-ads/ds.jpg`,
      areaOfStudy: 'Dog Grooming',
      contextualKeywords: [
        'breed styling',
        'breed grooming',
        'dog breed styling course',
        'advanced dog grooming',
        'show grooming',
        'breed standard grooming',
        'professional dog groomer',
        'dog grooming certification',
      ],
    },
  },
  dd: {
    name: 'Dog Daycare',
    url: `${baseUrl}/certification-courses/dog-daycare`,
    description: 'Learn dog behavior, handling, hygiene, and safety skills to start and grow a successful dog walking or daycare business.',
    certification: 'International Dog Care Professional™',
    subjects: undefined,
    workload: undefined,
    googleAds: {
      programName: 'Dog Daycare',
      programDescription: 'Start a Dog Care Business',
      imageUrl: `${baseUrl}/images/google-ads/dd.jpg`,
      areaOfStudy: 'Pet Care',
      contextualKeywords: [
        'dog daycare',
        'dog daycare course',
        'dog daycare certification',
        'dog walking',
        'dog walker certification',
        'pet sitting',
        'dog daycare business',
        'pet care career',
        'dog boarding',
      ],
    },
  },
  gt: {
    name: 'Grooming Technician',
    url: `${baseUrl}/certification-courses/grooming-technician`,
    description: 'Become a Certified Grooming Technician with interactive online training!',
    certification: 'Certified Grooming Technician™',
    subjects: undefined,
    workload: undefined,
    googleAds: {
      programName: 'Grooming Technician',
      programDescription: 'Start a Grooming Career',
      imageUrl: `${baseUrl}/images/google-ads/gt.jpg`,
      areaOfStudy: 'Dog Grooming',
      contextualKeywords: [
        'grooming technician',
        'dog bather',
        'dog grooming assistant',
        'dog grooming courses',
        'dog grooming certification',
        'pet grooming',
        'entry level dog grooming',
        'dog grooming career',
      ],
    },
  },
  de: {
    name: 'Dog Grooming Externship',
    url: `${baseUrl}/certification-courses/dog-grooming`,
    description: 'Learn professional dog grooming from basic care to advanced breed styling, gain hands-on experience, and build a successful grooming business.',
    certification: 'International Dog Grooming Professional™',
    subjects: undefined,
    workload: undefined,
    googleAds: {
      programName: 'Dog Grooming Externship',
      programDescription: 'Train in a Real Salon',
      imageUrl: `${baseUrl}/images/google-ads/de.jpg`,
      areaOfStudy: 'Dog Grooming',
      contextualKeywords: [
        'dog grooming externship',
        'dog grooming apprenticeship',
        'hands-on dog grooming training',
        'dog grooming courses',
        'dog grooming certification',
        'professional dog groomer',
        'dog grooming career',
        'become a dog groomer',
      ],
    },
  },
  te: {
    name: 'Dog Training Externship',
    url: `${baseUrl}/certification-courses/dog-training`,
    description: '',
    certification: 'International Dog Training Professional™',
    subjects: undefined,
    workload: undefined,
    googleAds: {
      programName: 'Dog Training Externship',
      programDescription: 'Gain Real-World Training',
      imageUrl: `${baseUrl}/images/google-ads/te.jpg`,
      areaOfStudy: 'Dog Training',
      contextualKeywords: [
        'dog training externship',
        'dog training apprenticeship',
        'hands-on dog training',
        'dog training courses',
        'dog training certification',
        'professional dog trainer',
        'dog training career',
        'become a dog trainer',
      ],
    },
  },
};
