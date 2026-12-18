/**
 * Google tag gateway for advertisers: the Google tag and its measurement requests are served
 * from this path on our own domain and forwarded to Google by the proxy.
 *
 * Keep it in step with the matcher in src/proxy.ts.
 */
export const GOOGLE_TAG_GATEWAY_PATH = '/metrics';

/** Whether the value is safe to use in the gateway's host name */
export const isGoogleTagId = (value: string | undefined): value is string => typeof value === 'string' && /^[\w-]+$/u.test(value);

export const isGoogleTagGatewayPath = (pathname: string): boolean => pathname === GOOGLE_TAG_GATEWAY_PATH || pathname.startsWith(`${GOOGLE_TAG_GATEWAY_PATH}/`);
