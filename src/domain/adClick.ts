/**
 * The click IDs that ad platforms add to landing page URLs
 *
 * Google Ads: gclid, or gbraid and wbraid for some iOS traffic
 * Microsoft Ads: msclkid
 */
type ClickIdName = 'gclid' | 'gbraid' | 'wbraid' | 'msclkid';

/** The sizes of the back end's columns. Longer values are ignored, because a truncated click ID is useless. */
const maxLengths: Record<ClickIdName, number> = {
  gclid: 255,
  gbraid: 255,
  wbraid: 255,
  msclkid: 1_024,
};

export interface AdPlatform {
  cookieName: string;
  clickIdNames: readonly ClickIdName[];
}

/**
 * Each platform's click is stored in its own cookie, so that a click on one platform's ad
 * doesn't erase another's, and each cookie expires 90 days after that platform's latest click.
 */
export const adPlatforms: readonly AdPlatform[] = [
  { cookieName: 'adClickGoogle', clickIdNames: [ 'gclid', 'gbraid', 'wbraid' ] },
  { cookieName: 'adClickMicrosoft', clickIdNames: [ 'msclkid' ] },
];

export const GOOGLE_AD_PLATFORM = adPlatforms[0];

export type AdClick = Partial<Record<ClickIdName, string>>;

const isClickId = (value: string | null, maxLength: number): value is string => value !== null && value.length <= maxLength && /^[\w.-]+$/u.test(value);

/** Gets one platform's valid click IDs from a query string or cookie value, or null if there aren't any */
export const parseAdClick = (params: URLSearchParams, platform: AdPlatform): AdClick | null => {
  const adClick: AdClick = {};

  for (const name of platform.clickIdNames) {
    const value = params.get(name);
    if (isClickId(value, maxLengths[name])) {
      adClick[name] = value;
    }
  }

  return Object.keys(adClick).length ? adClick : null;
};

export const serializeAdClick = (adClick: AdClick): string => new URLSearchParams(adClick).toString();
