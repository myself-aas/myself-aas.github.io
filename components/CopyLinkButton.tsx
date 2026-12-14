'use client';

import React, { useState } from 'react';
import { Link2, Check } from 'lucide-react';
import { Tooltip } from '@base-ui/react/tooltip';
import { Button } from './ui/button';
import { useToastManager } from './ui/toast';

interface CopyLinkButtonProps {
  url?: string;
  className?: string;
}

export default function CopyLinkButton({ url, className = '' }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);
  const toastManager = useToastManager();

  const handleCopy = async () => {
    try {
      const linkToCopy = url || (typeof window !== 'undefined' ? window.location.href : '');
      if (!linkToCopy) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(linkToCopy);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = linkToCopy;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      setCopied(true);
      toastManager.add({
        title: 'Link copied to clipboard',
        type: 'success',
        timeout: 2500,
      });

      setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      toastManager.add({
        title: 'Unable to copy link',
        type: 'error',
        timeout: 3000,
      });
    }
  };

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <Tooltip.Root>
        <Tooltip.Trigger
          render={
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopy}
              aria-label="Copy article link to clipboard"
              className={
                copied
                  ? 'border-teal bg-paper text-teal hover:border-teal hover:text-teal'
                  : 'text-ink-soft hover:border-signal hover:text-signal'
              }
            />
          }
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-teal shrink-0" aria-hidden="true" />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Copy Link</span>
            </>
          )}
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner sideOffset={6}>
            <Tooltip.Popup className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-1 text-[12px] font-sans text-[var(--color-foreground)] shadow-md">
              Copy article link to clipboard
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </div>
  );
}
