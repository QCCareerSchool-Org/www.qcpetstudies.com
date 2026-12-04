/* eslint-disable custom/no-window-outside-effects */
import { Big } from 'big.js';

import type { CourseCode } from '@/domain/courseCode';
import type { CurrencyCode } from '@/domain/currencyCode';
import type { Enrollment } from '@/domain/enrollment';
import { googleAdsAccounts } from '@/lib/googleAdsAccounts';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export interface GAUserData {
  email: string;
  /**
   * Must be in E.164 format.
   * Omit when the telephone country code cannot be reliably determined.
   */
  phone_number?: string;
  /**
   * Address-based matching requires first_name, last_name,
   * postal_code, and country. Other address fields are optional.
   */
  address?: {
    first_name?: string;
    last_name?: string;
    street?: string;
    city?: string;
    region?: string;
    /**
     * Use five-digit ZIP codes for US addresses.
     * Omit when no postal code is available.
     */
    postal_code?: string;
    country?: string;
  };
}

export interface GAItem {
  item_id: string;
  item_name: string;
  affiliation?: string;
  price: number;
  discount?: number;
  quantity?: number;
}

/** An item shown in a list. Prices aren't needed for list events. */
export interface GAListItem {
  item_id: string;
  item_name: string;
  /** Zero-based position in the list */
  index: number;
}

export interface GAItemList {
  item_list_id: string;
  item_list_name: string;
}

interface GoogleAdsItem {
  google_business_vertical: string;
}

interface GoogleAdsEducationItem extends GoogleAdsItem {
  /** Must match the Program ID in the Google Ads education data feed */
  id: string;
  google_business_vertical: 'education';
}

/** Whether a telephone number is already in E.164 format (e.g., +16135551234) */
export const isE164 = (telephoneNumber: string): boolean => /^\+[1-9]\d{6,14}$/u.test(telephoneNumber);

/** Dispatch an event through the Google tag */
export const gaEvent = (action: string, params?: unknown): void => {
  window.gtag?.('event', action, params);
};

/**
 * Provide customer data for GA4 user-provided data collection and Google Ads Enhanced Conversions.
 * Call before the events that should include it.
 *
 * gtag merges successive user_data values, so the existing value is cleared first. Otherwise
 * fields set on page load from a previous visitor's cookie could be attached to this visitor.
 */
const gaSetUserData = (userData: GAUserData): void => {
  window.gtag?.('set', 'user_data', null);
  window.gtag?.('set', 'user_data', userData);
};

export const gaViewItem = (currency: CurrencyCode, value: number, items: GAItem[]): void => {
  // GA4 item view event
  gaEvent('view_item', {
    send_to: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID, // eslint-disable-line camelcase
    currency,
    value,
    items,
  });

  for (const account of googleAdsAccounts) {
    // Google Ads dynamic remarketing event
    gaEvent('view_item', {
      send_to: account.id, // eslint-disable-line camelcase
      value,
      items: items.map((item): GoogleAdsEducationItem => ({
        id: item.item_id,
        google_business_vertical: 'education', // eslint-disable-line camelcase
      })),
    });
  }
};

export const gaViewItemList = (itemList: GAItemList, items: GAListItem[]): void => {
  // GA4 item list view event
  gaEvent('view_item_list', {
    send_to: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID, // eslint-disable-line camelcase
    ...itemList,
    items,
  });

  for (const account of googleAdsAccounts) {
    // Google Ads dynamic remarketing event
    gaEvent('view_item_list', {
      send_to: account.id, // eslint-disable-line camelcase
      items: items.map((item): GoogleAdsEducationItem => ({
        id: item.item_id,
        google_business_vertical: 'education', // eslint-disable-line camelcase
      })),
    });
  }
};

export const gaSelectItem = (itemList: GAItemList, item: GAListItem): void => {
  // GA4 item selection event (not used by Google Ads)
  gaEvent('select_item', {
    send_to: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID, // eslint-disable-line camelcase
    ...itemList,
    items: [ item ],
  });
};

export const gaLead = (leadId: string, userData: GAUserData, courseCode?: CourseCode): void => {
  gaSetUserData(userData);

  // GA4 lead event
  gaEvent('generate_lead', {
    send_to: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID, // eslint-disable-line camelcase
    lead_id: leadId, // eslint-disable-line camelcase
    ...(courseCode ? { course_code: courseCode } : undefined), // eslint-disable-line camelcase
  });

  for (const account of googleAdsAccounts) {
    if (account.conversionLabels.lead) {
      // Google Ads lead conversion event
      gaEvent('conversion', {
        send_to: `${account.id}/${account.conversionLabels.lead}`, // eslint-disable-line camelcase
        transaction_id: leadId, // eslint-disable-line camelcase
      });
    }
  }
};

export const gaDownloadBrochure = (filename?: string): void => {
  // GA4 brochure download event
  gaEvent('brochure_download', {
    send_to: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID, // eslint-disable-line camelcase
    ...(filename ? { file_name: filename } : undefined), // eslint-disable-line camelcase
  });
};

export const gaSale = (enrollment: Enrollment): void => {
  const postalCode = enrollment.postalCode === null
    ? undefined
    : enrollment.countryCode === 'US'
      ? enrollment.postalCode.substring(0, 5)
      : enrollment.postalCode;

  const userData: GAUserData = {
    email: enrollment.emailAddress.toLowerCase(),
    ...(isE164(enrollment.telephoneNumber) ? { phone_number: enrollment.telephoneNumber } : undefined), // eslint-disable-line camelcase
    address: {
      first_name: enrollment.firstName.toLowerCase(), // eslint-disable-line camelcase
      last_name: enrollment.lastName.toLowerCase(), // eslint-disable-line camelcase
      street: enrollment.address1.toLowerCase(),
      city: enrollment.city.toLowerCase(),
      ...(postalCode ? { postal_code: postalCode.toLowerCase() } : undefined), // eslint-disable-line camelcase
      ...(enrollment.provinceCode ? { region: enrollment.provinceCode.toLowerCase() } : undefined),
      country: enrollment.countryCode.toLowerCase(),
    },
  };

  gaSetUserData(userData);

  // GA4 e-commerce purchase event
  gaEvent('purchase', {
    send_to: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID, // eslint-disable-line camelcase
    transaction_id: enrollment.id.toString(), // eslint-disable-line camelcase
    value: enrollment.cost,
    currency: enrollment.currencyCode,
    tax: 0,
    shipping: 0,
    items: enrollment.courses.map((c): GAItem => {
      const discount = Big(c.planDiscount).plus(c.discount);
      return {
        item_id: c.code, // eslint-disable-line camelcase
        item_name: c.name, // eslint-disable-line camelcase
        affiliation: enrollment.school,
        price: parseFloat(Big(c.baseCost).minus(discount).toFixed(2)),
        discount: parseFloat(discount.toFixed(2)),
        quantity: 1,
      };
    }),
  });

  // Adjust the Google Ads conversion value to reflect expected collectible revenue
  // based on historical collection rates for installment payment plans.
  // Rates calculated on 2023-11-14 using enrollments from 24–30 months prior.
  const priceModifier = enrollment.paymentPlan === 'full'
    ? 1
    : enrollment.countryCode === 'US' ? 0.5722 : enrollment.countryCode === 'CA' ? 0.6614 : 0.5320;

  for (const account of googleAdsAccounts) {
    // Google Ads dynamic remarketing purchase event
    gaEvent('purchase', {
      send_to: account.id, // eslint-disable-line camelcase
      value: enrollment.cost,
      items: enrollment.courses.map((c): GoogleAdsEducationItem => {
        return {
          id: c.code,
          google_business_vertical: 'education', // eslint-disable-line camelcase
        };
      }),
    });

    if (account.conversionLabels.sale) {
      // Google Ads sale conversion event
      gaEvent('conversion', {
        send_to: `${account.id}/${account.conversionLabels.sale}`, // eslint-disable-line camelcase
        value: parseFloat(Big(enrollment.cost).times(priceModifier).toFixed(2)),
        currency: enrollment.currencyCode,
        transaction_id: enrollment.id.toString(), // eslint-disable-line camelcase
      });
    }
  }
};

/**
 * Send a page view after a client-side navigation to the Google Ads accounts whose
 * Google tag doesn't send them itself (see `historyPageViews` in googleAdsAccounts.ts).
 *
 * document.referrer doesn't change on client-side navigation, so the previous URL is
 * passed explicitly, matching what the Google tag sends for its own history page views.
 */
export const gaAdsHistoryPageView = (previousUrl?: string): void => {
  for (const account of googleAdsAccounts) {
    if (account.historyPageViews) {
      gaEvent('page_view', {
        send_to: account.id, // eslint-disable-line camelcase
        ...(previousUrl ? { page_referrer: previousUrl } : undefined), // eslint-disable-line camelcase
      });
    }
  }
};
