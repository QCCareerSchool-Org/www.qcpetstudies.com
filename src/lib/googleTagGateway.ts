/**
 * Forwards Google tag gateway requests to Google
 *
 * Follows Vercel's guide as closely as possible. Additions are marked "Not in Vercel's guide".
 *
 * @see https://vercel.com/kb/guide/google-tag-gateway-for-advertisers-on-vercel
 * @see https://developers.google.com/tag-platform/tag-manager/gateway/setup-guide?setup=manual
 */
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { adPlatforms } from '@/domain/adClick';
import { GOOGLE_TAG_GATEWAY_PATH } from '@/domain/googleTagGateway';
import { SESSION_ATTRIBUTES_COOKIE_NAME } from '@/domain/sessionAttributes';

// Not in Vercel's guide: the ID comes from an environment variable. src/proxy.ts only calls proxy() when it's a valid ID.
const TAG_ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID ?? '';

const GATEWAY_ORIGIN = `https://${TAG_ID.toLowerCase()}.fps.goog`;

/**
 * Not in Vercel's guide: our own cookies, which Google doesn't need. Everything else is forwarded,
 * so that the gateway keeps working if Google changes which cookies it uses.
 *
 * The user cookie contains the visitor's name and email address.
 */
const ownCookieNames = new Set([ 'user', SESSION_ATTRIBUTES_COOKIE_NAME, ...adPlatforms.map(p => p.cookieName) ]);

function coordinate(value: string | null, limit: number) {
  if (!value || !/^-?\d+(\.\d+)?$/u.test(value)) { return null; }
  const number = Number(value);
  return Number.isFinite(number) && Math.abs(number) <= limit
    ? number
    : null;
}

function cityName(value: string | null) {
  if (!value) { return null; }
  try {
    const city = decodeURIComponent(value).trim();
    // Omit unsupported characters rather than invent an encoding.
    return /^[\x20-\x7e]+$/u.test(city) && !/[;=]/u.test(city)
      ? city
      : null;
  } catch {
    return null;
  }
}

/** Not in Vercel's guide: removes our own cookies */
function withoutOwnCookies(cookie: string | null) {
  if (!cookie) { return null; }
  const kept = cookie.split(';').map(c => c.trim()).filter(c => c && !ownCookieNames.has(c.split('=', 1)[0].trim()));
  return kept.length ? kept.join('; ') : null;
}

/** Forwards a request for the gateway path to Google. Called from src/proxy.ts. */
export function proxy(request: NextRequest): NextResponse {
  const headers = new Headers(request.headers);

  // Replace caller-supplied location with Vercel's values.
  headers.delete('x-forwarded-country');
  headers.delete('x-forwarded-region');
  headers.delete('x-forwarded-countryregion');
  headers.delete('x-forwarded-geolocation');

  const country = request.headers.get('x-vercel-ip-country');
  const region = request.headers.get('x-vercel-ip-country-region');

  if (country && region) {
    headers.set('x-forwarded-countryregion', `${country}-${region}`);
  } else if (country) {
    headers.set('x-forwarded-country', country);
  }

  const latitude = coordinate(request.headers.get('x-vercel-ip-latitude'), 90);
  const longitude = coordinate(request.headers.get('x-vercel-ip-longitude'), 180);
  const city = cityName(request.headers.get('x-vercel-ip-city'));
  const location: string[] = [];

  if (latitude !== null && longitude !== null) {
    location.push(`latlong=${latitude},${longitude}`);
  }
  if (city) { location.push(`city=${city}`); }
  if (location.length) {
    headers.set('x-forwarded-geolocation', location.join(';'));
  }

  // Not in Vercel's guide: don't send our own cookies to Google
  const cookie = withoutOwnCookies(request.headers.get('cookie'));
  if (cookie) {
    headers.set('cookie', cookie);
  } else {
    headers.delete('cookie');
  }

  // Keep the full path and restore the gateway's trailing slash.
  const { pathname, search } = request.nextUrl;
  const path = pathname === GOOGLE_TAG_GATEWAY_PATH ? `${GOOGLE_TAG_GATEWAY_PATH}/` : pathname;
  const destination = new URL(`${path}${search}`, GATEWAY_ORIGIN);

  return NextResponse.rewrite(destination, {
    request: { headers },
  });
}
