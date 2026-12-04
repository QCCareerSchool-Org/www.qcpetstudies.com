const isDev = process.env.NODE_ENV !== 'production';

const expectedVariables = [
  // QC
  'PRICES_ENDPOINT',
  'ENROLLMENT_ENDPOINT',
  // Google
  'NEXT_PUBLIC_GOOGLE_TAG_ID',
  'NEXT_PUBLIC_GOOGLE_ANALYTICS_ID',
  'NEXT_PUBLIC_GOOGLE_ADS_ENABLED',
  // Meta
  'NEXT_PUBLIC_FACEBOOK_ID',
  'FACEBOOK_ACCESS_TOKEN',
  // Tiktok
  // 'TIKTOK_ID',
  // Microsoft Ads
  'BING_ID',
  // Pinterest
  'PINTEREST_ID',
  'PINTEREST_AD_ACCOUNT_ID',
  'PINTEREST_CONVERSION_TOKEN',
  // ActiveCampaign
  'ACTIVE_CAMPAIGN_ACCOUNT',
  'ACTIVE_CAMPAIGN_API_TOKEN',
  'ACTIVE_CAMPAIGN_ID',
  // Brevo
  'BREVO_CONVERSATIONS_ID',
  'BREVO_GROUP_ID',
  // cookies
  'JWT_SECRET_BASE64',
  // network
  'FIREWALL_BYPASS_SECRET',
  'PROXY_SECRET',
] as const;

// eslint-disable-next-line @typescript-eslint/require-await
export const register = async () => {
  for (const variable of expectedVariables) {
    const message = `Environment variable ${variable} not found`;
    if (!process.env[variable]) {
      if (!isDev) {
        throw Error(message);
      } else {
        console.warn(message);
      }
    }
  }
};
