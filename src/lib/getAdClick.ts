import 'server-only';

import { cookies } from 'next/headers';

import { getParam } from './getParam';
import type { AdClick } from '@/domain/adClick';
import { adPlatforms, parseAdClick } from '@/domain/adClick';
import { isSessionAttributes, SESSION_ATTRIBUTES_COOKIE_NAME } from '@/domain/sessionAttributes';

interface AdClickData extends AdClick {
  /** Encoded Google Ads session attributes */
  sessionAttributes?: string;
}

/**
 * Gets the visitor's most recent ad click on each platform: from the URL if it has one
 * for that platform, otherwise from the cookie set by the proxy when they arrived from the ad.
 *
 * Session attributes always come from the cookie. Cookies set by the proxy are
 * already visible here during the same request.
 */
export const getAdClick = async (searchParams: Promise<Record<string, string | string[] | undefined>>): Promise<AdClickData> => {
  const [ parameters, cookieStore ] = await Promise.all([ searchParams, cookies() ]);

  const urlParams = new URLSearchParams(Object.entries(parameters).map(([ key, value ]) => [ key, getParam(value) ?? '' ]));
  const sessionAttributes = cookieStore.get(SESSION_ATTRIBUTES_COOKIE_NAME)?.value;

  const result: AdClickData = isSessionAttributes(sessionAttributes) ? { sessionAttributes } : {};

  for (const platform of adPlatforms) {
    const cookieParams = new URLSearchParams(cookieStore.get(platform.cookieName)?.value);
    Object.assign(result, parseAdClick(urlParams, platform) ?? parseAdClick(cookieParams, platform));
  }

  return result;
};
