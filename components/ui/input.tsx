'use client';

import * as React from 'react';
import { Input as BaseInput } from '@base-ui/react/input';
import { cn } from '@/lib/utils';

export type InputProps = React.ComponentPropsWithoutRef<typeof BaseInput>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <BaseInput
        ref={ref}
        className={cn(
          'block w-full rounded-full border border-rule bg-paper px-5 py-3 text-[1.0625rem] tracking-[-0.022em] text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-signal transition-colors disabled:opacity-60',
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';
