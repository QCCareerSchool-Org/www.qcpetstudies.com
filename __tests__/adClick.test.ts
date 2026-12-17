/** @jest-environment node */
import { NextRequest } from 'next/server';

import { getAdClick } from '@/lib/getAdClick';
import { proxy } from '@/proxy';

const mockCookies = new Map<string, string>();

jest.mock('server-only', () => ({}), { virtual: true });

jest.mock('next/headers', () => ({
  cookies: async () => Promise.resolve({
    get: (name: string) => {
      const value = mockCookies.get(name);
      return typeof value === 'undefined' ? undefined : { name, value };
    },
  }),
}));

const getClickIds = async (params: Record<string, string> = {}) => {
  const clickIds = await getAdClick(Promise.resolve(params));
  delete clickIds.sessionAttributes;
  return clickIds;
};

const getSessionAttributes = async (): Promise<unknown> => {
  const { sessionAttributes } = await getAdClick(Promise.resolve({}));
  return sessionAttributes && JSON.parse(Buffer.from(sessionAttributes, 'base64url').toString('utf8'));
};

/** Simulate a visit: run the proxy and keep any cookies it sets */
const visit = (path: string, headers?: Record<string, string>) => {
  const response = proxy(new NextRequest(`https://www.example.com${path}`, { headers }));
  for (const { name, value } of response.cookies.getAll()) {
    if (value) {
      mockCookies.set(name, value);
    } else {
      mockCookies.delete(name);
    }
  }
  return response;
};

describe('ad click tracking', () => {
  beforeEach(() => {
    mockCookies.clear();
  });

  it('remembers the gclid for a later page without one', async () => {
    visit('/?gclid=abc_123-X');

    expect(await getClickIds()).toEqual({ gclid: 'abc_123-X' });
  });

  it('sets an HttpOnly cookie that lasts 90 days', () => {
    const header = visit('/?gclid=abc').headers.get('set-cookie') ?? '';

    expect(header).toMatch(/HttpOnly/iu);
    expect(header).toMatch(/Max-Age=7776000(?:;|$)/iu);
  });

  it('keeps the click ID when a later link has only UTM values', async () => {
    visit('/?gclid=abc');
    visit('/?utm_source=email');

    expect(await getClickIds({ utm_source: 'email' })).toEqual({ gclid: 'abc' }); // eslint-disable-line camelcase
  });

  it('keeps a Google click when a Microsoft ad is clicked later', async () => {
    visit('/?gclid=abc');
    visit('/?msclkid=def');

    expect(await getClickIds()).toEqual({ gclid: 'abc', msclkid: 'def' });
  });

  it('keeps a Microsoft click when a Google ad is clicked later', async () => {
    visit('/?msclkid=def');
    visit('/?gclid=abc');

    expect(await getClickIds()).toEqual({ gclid: 'abc', msclkid: 'def' });
  });

  it('replaces all of a platform\'s click IDs when a newer ad on that platform is clicked', async () => {
    visit('/?gbraid=g1&wbraid=w1');
    visit('/?gclid=abc');

    expect(await getClickIds()).toEqual({ gclid: 'abc' });
  });

  it('stores each platform in its own cookie', () => {
    visit('/?gclid=abc&msclkid=def');

    expect(mockCookies.get('adClickGoogle')).toBe('gclid=abc');
    expect(mockCookies.get('adClickMicrosoft')).toBe('msclkid=def');
  });

  it('prefers the URL over the cookie for each platform without mixing the two', async () => {
    visit('/?gbraid=old');

    expect(await getClickIds({ gclid: 'new' })).toEqual({ gclid: 'new' });
  });

  it('combines a click in the URL with another platform\'s click in a cookie', async () => {
    visit('/?gclid=old');

    expect(await getClickIds({ msclkid: 'new' })).toEqual({ gclid: 'old', msclkid: 'new' });
  });

  it.each([ '', '%3Cscript%3E', 'a'.repeat(256) ])('ignores an invalid click ID (%#)', async value => {
    visit('/?gclid=good');
    visit(`/?gclid=${value}`);

    expect(await getClickIds({ gclid: decodeURIComponent(value) })).toEqual({ gclid: 'good' });
  });

  it('remembers gbraid and wbraid', async () => {
    visit('/?gbraid=g1&wbraid=w1');

    expect(await getClickIds()).toEqual({ gbraid: 'g1', wbraid: 'w1' });
  });

  it.each([ [ 'gclid', 255 ], [ 'gbraid', 255 ], [ 'wbraid', 255 ], [ 'msclkid', 1_024 ] ])('accepts a %s of up to %i characters', async (name, maxLength) => {
    const longest = 'a'.repeat(maxLength);

    expect(await getClickIds({ [name]: longest })).toEqual({ [name]: longest });
    expect(await getClickIds({ [name]: `${longest}a` })).toEqual({});
  });

  it('returns nothing when there is no ad click', async () => {
    expect(await getClickIds()).toEqual({});
  });

  it('ignores an invalid cookie', async () => {
    mockCookies.set('adClickGoogle', 'gclid=%3Cscript%3E');
    mockCookies.set('adClickMicrosoft', 'msclkid=%3Cscript%3E');

    expect(await getClickIds()).toEqual({});
  });

  describe('session attributes', () => {
    const headers = { 'referer': 'https://www.google.com/', 'user-agent': 'Test Browser' };

    beforeEach(() => {
      jest.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('records the landing page visit in the format Google expects', async () => {
      visit('/courses?gad_source=1&gad_campaignid=22&gclid=abc', headers);

      /* eslint-disable camelcase */
      expect(await getSessionAttributes()).toEqual({
        gad_source: '1',
        gad_campaignid: '22',
        session_start_time_usec: '1700000000000000',
        landing_page_url: 'https://www.example.com/courses?gad_source=1&gad_campaignid=22&gclid=abc',
        landing_page_referrer: 'https://www.google.com/',
        landing_page_user_agent: 'Test Browser',
      });
      /* eslint-enable camelcase */
    });

    it('omits the URL and referrer when they would not fit in a cookie', async () => {
      visit(`/?gad_source=1&x=${'a'.repeat(4_000)}`, headers);

      expect(await getSessionAttributes()).toEqual({
        gad_source: '1', // eslint-disable-line camelcase
        session_start_time_usec: '1700000000000000', // eslint-disable-line camelcase
        landing_page_user_agent: 'Test Browser', // eslint-disable-line camelcase
      });
    });

    it('is kept when a Microsoft ad is clicked later', async () => {
      visit('/?gad_source=1&gclid=abc', headers);
      visit('/?msclkid=def', headers);

      expect(await getSessionAttributes()).toMatchObject({ gad_source: '1' }); // eslint-disable-line camelcase
    });

    it('is replaced by a newer Google click', async () => {
      visit('/?gad_source=1&gclid=abc', headers);
      visit('/?gad_source=2&gclid=def', headers);

      expect(await getSessionAttributes()).toMatchObject({ gad_source: '2' }); // eslint-disable-line camelcase
    });

    it('is kept when a later link is not an ad', async () => {
      visit('/?gad_source=1&gclid=abc', headers);
      visit('/?utm_source=email', headers);

      expect(await getSessionAttributes()).toMatchObject({ gad_source: '1' }); // eslint-disable-line camelcase
    });
  });
});
