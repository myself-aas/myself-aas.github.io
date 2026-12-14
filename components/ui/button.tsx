'use client';

import * as React from 'react';
import { Button as BaseButton } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/**
 * Apple button grammar (DESIGN.md): two grammars — pills for actions,
 * compact rectangles for utility. The full-pill radius IS the brand action
 * signal; every button presses with the system-wide scale(0.95).
 */
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-sans font-normal transition-[color,background-color,border-color,transform] duration-150 cursor-pointer active:scale-[0.95] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[var(--apple-focus)] focus-visible:outline-offset-2',
  {
    variants: {
      variant: {
        // button-primary — Action Blue pill, the signature action.
        primary: 'bg-signal text-white hover:bg-signal-deep',
        // button-pearl-capsule — neutral secondary on a soft divider ring.
        secondary: 'border-[3px] border-divider bg-pearl text-ink/80 hover:text-ink',
        // button-secondary-pill — ghost pill, the partner CTA beside a primary.
        outline: 'border border-signal bg-transparent text-signal hover:bg-signal/5',
        ghost: 'text-ink-soft hover:bg-band hover:text-ink',
        // button-dark-utility — ink rectangle for nav-scale utility actions.
        ink: 'bg-ink text-paper rounded-sm text-[0.875rem] tracking-[-0.016em] hover:bg-signal hover:text-white',
      },
      size: {
        sm: 'px-4 py-2 text-[0.875rem] tracking-[-0.016em]',
        md: 'px-[22px] py-[11px] text-[1.0625rem] tracking-[-0.022em]',
        lg: 'px-7 py-3.5 text-[1.125rem] font-light tracking-normal',
        icon: 'p-2.5',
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
