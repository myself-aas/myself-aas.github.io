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
          'block w-full rounded-[2px] border border-rule bg-paper px-3 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-signal focus:border-signal transition-colors disabled:opacity-60',
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';
