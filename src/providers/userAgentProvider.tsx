'use client';

import type { FC, PropsWithChildren } from 'react';
import { createContext } from 'react';

interface Props {
  userAgent: string | null;
}

/** The size of the back end's column. Longer values are left out rather than truncated. */
const MAX_LENGTH = 1_024;

export const UserAgentContext = createContext<string | null | undefined>(undefined);

export const UserAgentProvider: FC<PropsWithChildren<Props>> = ({ userAgent, children }) => (
  <UserAgentContext.Provider value={userAgent && userAgent.length <= MAX_LENGTH ? userAgent : null}>
    {children}
  </UserAgentContext.Provider>
);
