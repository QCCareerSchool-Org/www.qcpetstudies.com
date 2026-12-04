'use client';

import type { FC, MouseEventHandler, PropsWithChildren } from 'react';

interface Props {
  className?: string;
}

export const ChatLink: FC<PropsWithChildren<Props>> = ({ className, children }) => {
  const handleChatLinkClick: MouseEventHandler<HTMLAnchorElement> = e => {
    e.preventDefault();
    window.LiveChatWidget?.call('maximize');
  };

  return <a onClick={handleChatLinkClick} href="#" className={className}>{children}</a>;
};
