import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  // Boutons pilules — refonte 2026 (Figtree, couleurs Host Pro)
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,color,border-color,transform,box-shadow] duration-[260ms] ease-out hover:-translate-y-px active:translate-y-0 active:scale-[.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C51950]/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none border-[1.5px] border-transparent',
  {
    variants: {
      variant: {
        primary: 'bg-[#C51950] text-white hover:bg-[#96123B] hover:shadow-[0_10px_24px_-10px_rgba(150,18,59,.55)]',
        outline: 'bg-white border-[#2A0E1B] text-[#2A0E1B] hover:bg-[#2A0E1B] hover:text-white',
        ghost: 'bg-transparent text-[#2A0E1B] hover:bg-[#2A0E1B]/[.06]',
        secondary: 'bg-[#FBEEF2] text-[#96123B] hover:bg-[#F6DCE4]',
        gold: 'bg-[#F0CA6C] text-[#5C0A22] hover:bg-[#F5D88A]',
        danger: 'bg-[#E8265E] text-white hover:bg-[#C81E50]',
        success: 'bg-[#1F8A5B] text-white hover:bg-[#18724A]',
        subtle: 'bg-[#F7EEF0] text-[#43222F] hover:bg-[#F0E2E5]',
        link: 'border-0 rounded-none px-0 text-[#C51950] hover:underline hover:translate-y-0',
      },
      size: {
        sm: 'h-9 px-4 text-sm',
        md: 'h-11 px-6 text-[15px]',
        lg: 'h-12 px-7 text-base',
        xl: 'h-14 px-9 text-[17px]',
        icon: 'h-10 w-10 p-0',
        'icon-sm': 'h-8 w-8 p-0',
        'icon-lg': 'h-12 w-12 p-0',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        className={cn(
          buttonVariants({ variant, size, fullWidth }),
          className
        )}
        disabled={isLoading || disabled}
        ref={ref}
        {...props}
      >
        {isLoading ? (
          <>
            <svg
              className="h-4 w-4 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            {children}
          </>
        ) : (
          <>
            {leftIcon && <span className="flex items-center">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="flex items-center">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
