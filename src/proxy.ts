import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { AD_CLICK_COOKIE_NAME, parseAdClick, serializeAdClick } from '@/domain/adClick';
import { encodeSessionAttributes, SESSION_ATTRIBUTES_COOKIE_NAME } from '@/domain/sessionAttributes';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 90 * 86_400, // 90 days, the longest Google Ads accepts a gclid after the click
} as const;

/**
 * Remembers the ad click that brought the visitor here, so that it can be included
 * with a form they fill out on another page or a later visit.
 */
export const proxy = (request: NextRequest): NextResponse => {
  const response = NextResponse.next();

  const adClick = parseAdClick(request.nextUrl.searchParams);
  if (adClick) {
    response.cookies.set(AD_CLICK_COOKIE_NAME, serializeAdClick(adClick), cookieOptions);
  }

  const sessionAttributes = encodeSessionAttributes({
    url: new URL(request.url),
    referrer: request.headers.get('referer'),
    userAgent: request.headers.get('user-agent'),
    time: Date.now(),
  });
  if (sessionAttributes) {
    response.cookies.set(SESSION_ATTRIBUTES_COOKIE_NAME, sessionAttributes, cookieOptions);
  } else if (adClick) {
    // the latest click isn't from Google, so don't keep describing an earlier one that is
    response.cookies.delete(SESSION_ATTRIBUTES_COOKIE_NAME);
  }

  return response;
};

// only run when there's an ad click to save
export const config = {
  matcher: [
    { source: '/:path*', has: [ { type: 'query', key: 'gclid' } ] },
    { source: '/:path*', has: [ { type: 'query', key: 'gbraid' } ] },
    { source: '/:path*', has: [ { type: 'query', key: 'wbraid' } ] },
    { source: '/:path*', has: [ { type: 'query', key: 'gad_source' } ] },
    { source: '/:path*', has: [ { type: 'query', key: 'gad_campaignid' } ] },
    { source: '/:path*', has: [ { type: 'query', key: 'msclkid' } ] },
  ],
};
