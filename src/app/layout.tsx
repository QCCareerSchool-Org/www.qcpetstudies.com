import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Suspense } from 'react';
import { ToastContainer } from 'react-toastify';

import type { LayoutComponent } from '../serverComponent';
import { FaviconMeta } from './favicon';
import styles from './layout.module.scss';
import { LayoutClient } from './layoutClient';
import { isUserValues } from '@/domain/userValues';
import { getServerData } from '@/lib/getServerData';
import { googleAdsAccounts } from '@/lib/googleAdsAccounts';
import { decodeJwt } from '@/lib/jwt';
import { Provider } from '@/providers';
import { ActiveCampaign } from '@/scripts/activeCampaign';
import { Bing } from '@/scripts/bing';
import { ChatGPT } from '@/scripts/chatgpt';
import { Facebook } from '@/scripts/facebook';
import { GoogleAnalytics } from '@/scripts/googleAnalytics';
import { OptInMonster } from '@/scripts/optInMonster';
import { Pinterest } from '@/scripts/printerest';
import { Tiktok } from '@/scripts/tiktok';

import './bootstrap.scss';
import './global.scss';

export const metadata: Metadata = {
  title: { default: 'QC Pet Studies', template: '%s - QC Pet Studies' },
  metadataBase: new URL('https://www.qcpetstudies.com'),
};

const RootLayout: LayoutComponent = async ({ children }) => {
  const { clientIp } = await getServerData();
  const jwt = (await cookies()).get('user')?.value;
  const result = jwt ? await decodeJwt(jwt) : undefined;
  const raw = result?.success ? result.value : undefined;
  const userValues = raw && isUserValues(raw) ? raw : undefined;

  return (
    <html lang="en">
      <head>
        {process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID && <GoogleAnalytics id={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID} adsIds={googleAdsAccounts.map(a => a.id)} userValues={userValues} />}
        {process.env.NEXT_PUBLIC_FACEBOOK_ID && <Facebook id={process.env.NEXT_PUBLIC_FACEBOOK_ID} userValues={userValues} />}
        {process.env.TIKTOK_ID && <Tiktok id={process.env.TIKTOK_ID} />}
        {process.env.BING_ID && <Bing id={process.env.BING_ID} userValues={userValues} />}
        {process.env.PINTEREST_ID && <Pinterest id={process.env.PINTEREST_ID} userValues={userValues} />}
        {process.env.ACTIVE_CAMPAIGN_ID && <ActiveCampaign id={process.env.ACTIVE_CAMPAIGN_ID} userValues={userValues} />}
        {process.env.CHATGPT_PIXEL_ID && <ChatGPT pixelId={process.env.CHATGPT_PIXEL_ID} />}
        <FaviconMeta />
      </head>
      <body className="d-flex flex-column">
        <Provider userValues={userValues} clientIp={clientIp}>
          {children}
        </Provider>
        <OptInMonster />
        <Suspense><LayoutClient /></Suspense>
        <ToastContainer pauseOnFocusLoss pauseOnHover position="top-center" className={styles.toastContainer} />
      </body>
    </html>
  );
};

export default RootLayout;
