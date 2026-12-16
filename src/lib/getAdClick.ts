import 'server-only';

import { cookies } from 'next/headers';

import { getParam } from './getParam';
import type { AdClick } from '@/domain/adClick';
import { AD_CLICK_COOKIE_NAME, parseAdClick } from '@/domain/adClick';
import { isSessionAttributes, SESSION_ATTRIBUTES_COOKIE_NAME } from '@/domain/sessionAttributes';

interface AdClickData extends AdClick {
  /** Encoded Google Ads session attributes */
  sessionAttributes?: string;
}

/**
 * Gets the visitor's most recent ad click: from the URL if it has one, otherwise
 * from the cookie set by the proxy when they arrived from the ad.
 *
 * Session attributes always come from the cookie. Cookies set by the proxy are
 * already visible here during the same request.
 */
export const getAdClick = async (searchParams: Promise<Record<string, string | string[] | undefined>>): Promise<AdClickData> => {
  const [ parameters, cookieStore ] = await Promise.all([ searchParams, cookies() ]);

  const urlParams = new URLSearchParams(Object.entries(parameters).map(([ key, value ]) => [ key, getParam(value) ?? '' ]));
  const cookieParams = new URLSearchParams(cookieStore.get(AD_CLICK_COOKIE_NAME)?.value);
  const sessionAttributes = cookieStore.get(SESSION_ATTRIBUTES_COOKIE_NAME)?.value;

  return {
    ...(parseAdClick(urlParams) ?? parseAdClick(cookieParams)),
    ...(isSessionAttributes(sessionAttributes) ? { sessionAttributes } : undefined),
  };
};
