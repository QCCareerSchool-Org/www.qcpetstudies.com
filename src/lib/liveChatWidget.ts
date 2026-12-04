export {};

type LiveChatWidgetCall =
  & ((method: 'maximize', options?: { messageDraft?: string }) => void)
  & ((method: 'minimize') => void)
  & ((method: 'hide') => void)
  & ((method: 'destroy') => void)
  & ((method: 'set_customer_name', name: string) => void)
  & ((method: 'set_customer_email', email: string) => void)
  & ((method: 'set_session_variables', variables: Record<string, string>) => void)
  & ((method: 'update_session_variables', variables: Record<string, string>) => void);

interface LiveChatWidgetAPI {
  call: LiveChatWidgetCall;
  on: (event: string, callback: (payload?: unknown) => void) => void;
  once: (event: string, callback: (payload?: unknown) => void) => void;
  off: (event: string, callback: (payload?: unknown) => void) => void;
}

declare global {
  interface Window {
    LiveChatWidget?: LiveChatWidgetAPI;
  }
}
