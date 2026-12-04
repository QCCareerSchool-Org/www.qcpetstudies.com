/* eslint-disable custom/no-window-outside-effects */
import { gaAdsHistoryPageView } from '@/lib/gtag';

jest.mock('@/lib/googleAdsAccounts', () => ({
  googleAdsAccounts: [
    { id: 'AW-111', conversionLabels: {} },
    { id: 'AW-222', conversionLabels: {}, historyPageViews: true },
  ],
}));

describe('gaAdsHistoryPageView', () => {
  const gtagMock = jest.fn();

  beforeEach(() => {
    gtagMock.mockReset();
    window.gtag = gtagMock;
  });

  afterEach(() => {
    delete window.gtag;
  });

  it('sends a page_view only to accounts with history page views enabled', () => {
    gaAdsHistoryPageView('https://example.com/previous');

    expect(gtagMock).toHaveBeenCalledTimes(1);
    expect(gtagMock).toHaveBeenCalledWith('event', 'page_view', { send_to: 'AW-222', page_referrer: 'https://example.com/previous' }); // eslint-disable-line camelcase
  });

  it('omits page_referrer when there is no previous URL', () => {
    gaAdsHistoryPageView();

    expect(gtagMock).toHaveBeenCalledWith('event', 'page_view', { send_to: 'AW-222' }); // eslint-disable-line camelcase
  });

  it('does nothing when the Google tag is not loaded', () => {
    delete window.gtag;

    expect(() => gaAdsHistoryPageView('https://example.com/previous')).not.toThrow();
  });
});
