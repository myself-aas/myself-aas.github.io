'use client';

import * as React from 'react';
import { Toast } from '@base-ui/react/toast';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const useToastManager = Toast.useToastManager;

function ToastList() {
  const { toasts } = Toast.useToastManager();

  return (
    <Toast.Viewport className="fixed bottom-4 right-4 z-[70] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none">
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isSuccess = toast.type === 'success';

        return (
          <Toast.Root
            key={toast.id}
            toast={toast}
            className={cn(
              'relative flex items-start justify-between gap-3 rounded-[2px] border bg-paper p-3.5 text-ink transition-all duration-200 data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0 data-[ending-style]:translate-y-2 data-[ending-style]:opacity-0',
              isError
                ? 'border-signal bg-signal-wash'
                : isSuccess
                  ? 'border-teal'
                  : 'border-rule'
            )}
          >
            <Toast.Content className="flex flex-1 items-start gap-2.5 text-[0.8125rem]">
              {isSuccess && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />}
              {isError && <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />}
              <div className="space-y-0.5">
                {toast.title && (
                  <Toast.Title className="font-sans font-semibold text-ink">
                    {toast.title}
                  </Toast.Title>
                )}
                {toast.description && (
                  <Toast.Description className="font-sans text-[0.8125rem] text-ink-soft leading-snug">
                    {toast.description}
                  </Toast.Description>
                )}
              </div>
            </Toast.Content>
            <Toast.Close
              aria-label="Dismiss notification"
              className="rounded-[2px] p-1 text-ink-soft hover:bg-band hover:text-ink transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </Toast.Close>
          </Toast.Root>
        );
      })}
    </Toast.Viewport>
  );
}

export function AppToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <Toast.Provider timeout={3500} limit={3}>
      {children}
      <Toast.Portal>
        <ToastList />
      </Toast.Portal>
    </Toast.Provider>
  );
}
