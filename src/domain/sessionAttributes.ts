export const SESSION_ATTRIBUTES_COOKIE_NAME = 'sessionAttributes';

/** browsers reject cookies over 4096 bytes, including the name and attributes */
const MAX_LENGTH = 3_800;

interface Visit {
  url: URL;
  referrer: string | null;
  userAgent: string | null;
  /** milliseconds since the epoch */
  time: number;
}

/** Whether a string looks like a value created by encodeSessionAttributes */
export const isSessionAttributes = (value: string | undefined): value is string => typeof value === 'string' && /^[\w-]+$/u.test(value);

const encode = (attributes: Record<string, string>): string => Buffer.from(JSON.stringify(attributes), 'utf8').toString('base64url');

/**
 * Encodes the Google Ads session attributes for a visit that came from a Google ad,
 * or returns null if it didn't come from one.
 *
 * This is a server-side version of Google's getSessionAttributes() helper and must produce the same format.
 * @see https://support.google.com/google-ads/answer/16194756
 */
export const encodeSessionAttributes = ({ url, referrer, userAgent, time }: Visit): string | null => {
  const gadParams = [ ...url.searchParams ].filter(([ key ]) => key.startsWith('gad_'));

  if (!gadParams.length && ![ 'gclid', 'gbraid', 'wbraid' ].some(key => url.searchParams.get(key))) {
    return null;
  }

  const required = {
    ...Object.fromEntries(gadParams),
    session_start_time_usec: (time * 1_000).toString(), // eslint-disable-line camelcase
    landing_page_user_agent: userAgent ?? '', // eslint-disable-line camelcase
  };

  const full = encode({
    ...required,
    landing_page_url: url.href, // eslint-disable-line camelcase
    landing_page_referrer: referrer ?? '', // eslint-disable-line camelcase
  });
  if (full.length <= MAX_LENGTH) {
    return full;
  }

  // Google recommends leaving out the URL and referrer when the value is too large
  const reduced = encode(required);
  return reduced.length <= MAX_LENGTH ? reduced : null;
};
