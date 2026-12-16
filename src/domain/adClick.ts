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

const clickIdNames = Object.keys(maxLengths) as ClickIdName[];

export type AdClick = Partial<Record<ClickIdName, string>>;

export const AD_CLICK_COOKIE_NAME = 'adClick';

const isClickId = (value: string | null, maxLength: number): value is string => value !== null && value.length <= maxLength && /^[\w.-]+$/u.test(value);

/** Gets the valid click IDs from a query string or cookie value, or null if there aren't any */
export const parseAdClick = (params: URLSearchParams): AdClick | null => {
  const adClick: AdClick = {};

  for (const name of clickIdNames) {
    const value = params.get(name);
    if (isClickId(value, maxLengths[name])) {
      adClick[name] = value;
    }
  }

  return Object.keys(adClick).length ? adClick : null;
};

export const serializeAdClick = (adClick: AdClick): string => new URLSearchParams(adClick).toString();
