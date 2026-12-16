'use client';

import type { FC, PropsWithChildren } from 'react';

import { CaptchaProvider } from './captchaProvider';
import { IPProvider } from './ipProvider';
import { ScreenSizeProvider } from './screenSizeProvider';
import { ScreenWidthProvider } from './screenWidthProvider';
import { ScrollPositionProvider } from './scrollPositionProvider';
import { TaxCreditPopupProvider } from './taxCreditPopupProvider';
import { UserAgentProvider } from './userAgentProvider';
import { UserValuesProvider } from './userValuesProvider';
import type { UserValues } from '@/domain/userValues';

const reCaptchaKey = process.env.NEXT_PUBLIC_RECAPTCHA_KEY;

interface Props {
  userValues?: UserValues;
  clientIp: string | null;
  userAgent: string | null;
}

export const Provider: FC<PropsWithChildren<Props>> = ({ userValues, clientIp, userAgent, children }) => (
  <UserValuesProvider {...userValues}>
    <IPProvider clientIp={clientIp}>
      <UserAgentProvider userAgent={userAgent}>
        <ScreenWidthProvider>
          <ScreenSizeProvider>
            <ScrollPositionProvider>
              <CaptchaProvider reCaptchaKey={reCaptchaKey}>
                <TaxCreditPopupProvider>
                  {children}
                </TaxCreditPopupProvider>
              </CaptchaProvider>
            </ScrollPositionProvider>
          </ScreenSizeProvider>
        </ScreenWidthProvider>
      </UserAgentProvider>
    </IPProvider>
  </UserValuesProvider>
);
