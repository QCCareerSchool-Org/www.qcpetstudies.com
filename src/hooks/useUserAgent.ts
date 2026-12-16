import { useContext } from 'react';

import { UserAgentContext } from '@/providers/userAgentProvider';

export const useUserAgent = (): string | null => {
  const context = useContext(UserAgentContext);
  if (context === undefined) {
    throw Error('useUserAgent must be used within a UserAgentProvider');
  }
  return context;
};
