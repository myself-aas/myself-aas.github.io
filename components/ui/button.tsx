'use client';

import * as React from 'react';
import { Button as BaseButton } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-[2px] font-sans font-medium transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-signal focus-visible:outline-offset-2',
  {
    variants: {
      variant: {
        primary: 'bg-signal text-paper hover:bg-signal-deep',
        secondary: 'border border-rule bg-band text-ink hover:border-signal hover:text-signal',
        outline: 'border border-signal bg-transparent text-signal hover:bg-signal hover:text-paper',
        ghost: 'text-ink-soft hover:bg-band hover:text-ink',
        ink: 'bg-ink text-paper hover:bg-signal hover:text-paper',
      },
      size: {
        sm: 'px-3 py-1.5 text-[0.8125rem]',
        md: 'px-4 py-2 text-[0.8125rem] sm:text-sm',
        lg: 'px-5 py-2.5 text-sm',
        icon: 'p-2',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ComponentPropsWithoutRef<typeof BaseButton>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => {
    return (
      <BaseButton
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
