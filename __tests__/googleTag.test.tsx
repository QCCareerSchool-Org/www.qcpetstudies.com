import { render } from '@testing-library/react';
import type { FC } from 'react';

import type { UserValues } from '@/domain/userValues';
import { GoogleTag } from '@/scripts/googleTag';

jest.mock('next/script', () => {
  const MockScript: FC<{ id: string; src?: string; dangerouslySetInnerHTML?: { __html: string } }> = ({ id, src, dangerouslySetInnerHTML }) => (
    <div data-testid={id} data-src={src}>{dangerouslySetInnerHTML?.__html}</div>
  );
  return { __esModule: true, default: MockScript };
});

const getScripts = (container: HTMLElement): { init: string; src: string | null } => ({
  init: container.querySelector('[data-testid="google-tag-init"]')?.textContent ?? '',
  src: container.querySelector('[data-testid="google-tag"]')?.getAttribute('data-src') ?? null,
});

describe('GoogleTag', () => {
  it('loads the container with gtm.js and sends no config commands', () => {
    const { container } = render(<GoogleTag id="GTM-TEST123" />);
    const { init, src } = getScripts(container);

    expect(src).toBe('https://www.googletagmanager.com/gtm.js?id=GTM-TEST123');
    expect(init).toContain('function gtag(){dataLayer.push(arguments);}');
    expect(init).toContain('gtag(\'js\', new Date());');
    expect(init).not.toContain('config');
    expect(init).not.toContain('user_data');
  });

  it('sets user_data before the container loads when the visitor is known', () => {
    const userValues: UserValues = { emailAddress: 'test@example.com', firstName: 'Test', countryCode: 'CA' };

    const { container } = render(<GoogleTag id="GTM-TEST123" userValues={userValues} />);
    const { init } = getScripts(container);

    expect(init).toContain('gtag(\'set\', \'user_data\'');
    expect(init).toContain('"email":"test@example.com"');
    expect(init).toContain('"first_name":"test"');
    expect(init).toContain('"country":"ca"');
  });
});
