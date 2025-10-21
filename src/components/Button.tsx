import clsx from 'clsx'
import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Spinner } from './Spinner'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-amber text-brand-charcoal hover:bg-brand-glow focus-visible:outline-brand-amber',
  secondary:
    'bg-brand-glow text-brand-charcoal hover:bg-brand-amber focus-visible:outline-brand-amber',
  ghost:
    'bg-transparent text-brand-glow hover:bg-brand-slate/40 focus-visible:outline-brand-amber',
  danger:
    'bg-brand-clay text-brand-glow hover:bg-brand-clay/80 focus-visible:outline-brand-amber',
  outline:
    'border border-brand-amber/70 text-brand-amber hover:bg-brand-amber/10 focus-visible:outline-brand-amber',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-5 text-base',
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      className,
      children,
      leftIcon,
      rightIcon,
      type = 'button',
      ...rest
    },
    ref,
  ) => {
    const computedDisabled = Boolean(disabled) || isLoading
    return (
      <button
        ref={ref}
        type={type}
        className={clsx(
          'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        disabled={computedDisabled}
        aria-busy={isLoading}
        {...rest}
      >
        {isLoading ? (
          <Spinner size="sm" className="text-brand-charcoal" />
        ) : (
          <>
            {leftIcon ? <span className="inline-flex">{leftIcon}</span> : null}
            <span>{children}</span>
            {rightIcon ? <span className="inline-flex">{rightIcon}</span> : null}
          </>
        )}
      </button>
    )
  },
)

Button.displayName = 'Button'

export { Button }
