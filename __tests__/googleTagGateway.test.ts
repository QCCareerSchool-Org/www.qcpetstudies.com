/** @jest-environment node */
import { NextRequest } from 'next/server';

import { isGoogleTagGatewayPath } from '@/domain/googleTagGateway';
import type * as Gateway from '@/lib/googleTagGateway';
import type * as Proxy from '@/proxy';

/** Runs the function with the given container ID in the environment */
const withTagId = <T>(tagId: string | undefined, fn: () => T): T => {
  const original = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID;
  setTagId(tagId);
  try {
    return fn();
  } finally {
    setTagId(original);
  }
};

/** Loads a fresh copy of a module, because the gateway reads the container ID when it loads */
const isolatedRequire = (path: string): unknown => {
  let loaded: unknown;
  jest.isolateModules(() => {
    loaded = jest.requireActual(path);
  });
  return loaded;
};

/** process.env converts undefined to the string "undefined", so it has to be deleted instead */
const setTagId = (tagId: string | undefined): void => {
  if (typeof tagId === 'undefined') {
    delete process.env.NEXT_PUBLIC_GOOGLE_TAG_ID;
  } else {
    process.env.NEXT_PUBLIC_GOOGLE_TAG_ID = tagId;
  }
};

const gateway = withTagId('GTM-TEST123', () => isolatedRequire('@/lib/googleTagGateway') as typeof Gateway);

const rewrite = (path: string, headers?: Record<string, string>): { destination: string | null; header: (name: string) => string | null } => {
  const response = gateway.proxy(new NextRequest(`https://www.example.com${path}`, { headers }));
  const overridden = response.headers.get('x-middleware-override-headers')?.split(',') ?? [];
  return {
    destination: response.headers.get('x-middleware-rewrite'),
    header: name => (overridden.includes(name) ? response.headers.get(`x-middleware-request-${name}`) : null),
  };
};

describe('Google tag gateway', () => {
  it.each([
    [ '/metrics', true ],
    [ '/metrics/', true ],
    [ '/metrics/g/collect', true ],
    [ '/metricsx', false ],
    [ '/', false ],
  ])('recognizes %s as a gateway path: %s', (path, expected) => {
    expect(isGoogleTagGatewayPath(path)).toBe(expected);
  });

  it('forwards the tag request to the container\'s gateway host with a trailing slash', () => {
    expect(rewrite('/metrics?id=GTM-TEST123').destination).toBe('https://gtm-test123.fps.goog/metrics/?id=GTM-TEST123');
  });

  it('forwards measurement requests unchanged', () => {
    expect(rewrite('/metrics/g/collect?v=2&tid=G-1').destination).toBe('https://gtm-test123.fps.goog/metrics/g/collect?v=2&tid=G-1');
  });

  it('sends the visitor\'s country and region in ISO 3166-2 format', () => {
    const { header } = rewrite('/metrics/healthy', { 'x-vercel-ip-country': 'CA', 'x-vercel-ip-country-region': 'ON' });

    expect(header('x-forwarded-countryregion')).toBe('CA-ON');
    expect(header('x-forwarded-country')).toBeNull();
  });

  it('sends only the country when the region is unknown', () => {
    const { header } = rewrite('/metrics/healthy', { 'x-vercel-ip-country': 'CA' });

    expect(header('x-forwarded-country')).toBe('CA');
    expect(header('x-forwarded-countryregion')).toBeNull();
  });

  it('sends the coordinates and decoded city', () => {
    const { header } = rewrite('/metrics/healthy', { 'x-vercel-ip-latitude': '45.4215', 'x-vercel-ip-longitude': '-75.6972', 'x-vercel-ip-city': 'Ottawa%20West' });

    expect(header('x-forwarded-geolocation')).toBe('latlong=45.4215,-75.6972;city=Ottawa West');
  });

  it('leaves out invalid coordinates and unsafe city names', () => {
    const { header } = rewrite('/metrics/healthy', { 'x-vercel-ip-latitude': '95', 'x-vercel-ip-longitude': '10', 'x-vercel-ip-city': 'a%3Bb' });

    expect(header('x-forwarded-geolocation')).toBeNull();
  });

  it('removes location headers sent by the visitor', () => {
    const { header } = rewrite('/metrics/healthy', { 'x-forwarded-countryregion': 'US-CA', 'x-forwarded-geolocation': 'city=Fake' });

    expect(header('x-forwarded-countryregion')).toBeNull();
    expect(header('x-forwarded-geolocation')).toBeNull();
  });

  it('forwards every cookie except our own', () => {
    const { header } = rewrite('/metrics/g/collect', { cookie: 'user=secret.jwt; _ga=GA1.1.1; adClickGoogle=gclid%3Dabc; adClickMicrosoft=msclkid%3Ddef; sessionAttributes=abc; _gcl_au=1.1; FPID=x; _fbp=fb.1; username=x' });

    expect(header('cookie')).toBe('_ga=GA1.1.1; _gcl_au=1.1; FPID=x; _fbp=fb.1; username=x');
  });

  it('removes the cookie header when there are only our own cookies', () => {
    const { header } = rewrite('/metrics/g/collect', { cookie: 'user=secret.jwt; sessionAttributes=abc' });

    expect(header('cookie')).toBeNull();
  });

  describe('in src/proxy.ts', () => {
    const run = (tagId: string | undefined, path: string): string | null => withTagId(tagId, () => {
      const { proxy } = isolatedRequire('@/proxy') as typeof Proxy;
      return proxy(new NextRequest(`https://www.example.com${path}`)).headers.get('x-middleware-rewrite');
    });

    it('forwards gateway requests', () => {
      expect(run('GTM-TEST123', '/metrics/healthy')).toBe('https://gtm-test123.fps.goog/metrics/healthy');
    });

    it.each([ 'evil.com/x', '', undefined ])('doesn\'t forward anything when the container ID is invalid or missing (%p)', tagId => {
      expect(run(tagId, '/metrics/healthy')).toBeNull();
    });

    it('doesn\'t forward other paths', () => {
      expect(run('GTM-TEST123', '/metricsx')).toBeNull();
    });
  });
});
