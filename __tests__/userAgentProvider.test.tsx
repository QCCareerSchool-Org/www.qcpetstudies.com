import { render } from '@testing-library/react';
import type { FC } from 'react';

import { useUserAgent } from '@/hooks/useUserAgent';
import { UserAgentProvider } from '@/providers/userAgentProvider';

const Consumer: FC = () => <>{useUserAgent() ?? 'none'}</>;

const renderUserAgent = (userAgent: string | null): string | null => render(<UserAgentProvider userAgent={userAgent}><Consumer /></UserAgentProvider>).container.textContent;

describe('UserAgentProvider', () => {
  it('provides a user agent that fits in the back end column', () => {
    const userAgent = 'a'.repeat(1_024);

    expect(renderUserAgent(userAgent)).toBe(userAgent);
  });

  it('leaves out a user agent that is too long', () => {
    expect(renderUserAgent('a'.repeat(1_025))).toBe('none');
  });
});
