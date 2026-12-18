import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { adPlatforms, GOOGLE_AD_PLATFORM, parseAdClick, serializeAdClick } from '@/domain/adClick';
import { isGoogleTagGatewayPath, isGoogleTagId } from '@/domain/googleTagGateway';
import { encodeSessionAttributes, SESSION_ATTRIBUTES_COOKIE_NAME } from '@/domain/sessionAttributes';
import { proxy as googleTagGatewayProxy } from '@/lib/googleTagGateway';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 90 * 86_400, // 90 days, the longest Google Ads accepts a gclid after the click
} as const;

export const proxy = (request: NextRequest): NextResponse => {
  // the gateway uses the ID in a host name, so it's only called with a valid one
  if (isGoogleTagId(process.env.NEXT_PUBLIC_GOOGLE_TAG_ID) && isGoogleTagGatewayPath(request.nextUrl.pathname)) {
    return googleTagGatewayProxy(request);
  }

  return rememberAdClick(request);
};

/**
 * Remembers the ad click that brought the visitor here, so that it can be included
 * with a form they fill out on another page or a later visit.
 *
 * Each platform's latest click is kept separately, so a click on a Microsoft ad
 * doesn't erase an earlier Google click, or vice versa.
 */
const rememberAdClick = (request: NextRequest): NextResponse => {
  const response = NextResponse.next();

  for (const platform of adPlatforms) {
    const adClick = parseAdClick(request.nextUrl.searchParams, platform);
    if (adClick) {
      response.cookies.set(platform.cookieName, serializeAdClick(adClick), cookieOptions);
    }
  }

  const sessionAttributes = encodeSessionAttributes({
    url: new URL(request.url),
    referrer: request.headers.get('referer'),
    userAgent: request.headers.get('user-agent'),
    time: Date.now(),
  });
  if (sessionAttributes) {
    response.cookies.set(SESSION_ATTRIBUTES_COOKIE_NAME, sessionAttributes, cookieOptions);
  } else if (parseAdClick(request.nextUrl.searchParams, GOOGLE_AD_PLATFORM)) {
    // there's a newer Google click whose attributes don't fit, so don't keep describing an earlier one
    response.cookies.delete(SESSION_ATTRIBUTES_COOKIE_NAME);
  }

  return response;
};

// only run for the Google tag gateway, or when there's an ad click to save
export const config = {
  matcher: [
    '/metrics', // GOOGLE_TAG_GATEWAY_PATH: the matcher has to be a literal
    '/metrics/:path*',
    { source: '/:path*', has: [ { type: 'query', key: 'gclid' } ] },
    { source: '/:path*', has: [ { type: 'query', key: 'gbraid' } ] },
    { source: '/:path*', has: [ { type: 'query', key: 'wbraid' } ] },
    { source: '/:path*', has: [ { type: 'query', key: 'gad_source' } ] },
    { source: '/:path*', has: [ { type: 'query', key: 'gad_campaignid' } ] },
    { source: '/:path*', has: [ { type: 'query', key: 'msclkid' } ] },
  ],
};
