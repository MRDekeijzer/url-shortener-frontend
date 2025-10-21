import clsx from 'clsx'
import { forwardRef } from 'react'
import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError = false, type = 'text', ...rest }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        data-error={hasError}
        className={clsx(
          'w-full rounded-xl border border-brand-slate/60 bg-brand-charcoal/60 px-4 py-3 text-brand-glow shadow-sm transition focus:border-brand-amber focus:outline-none focus:ring-2 focus:ring-brand-amber/60 data-[error=true]:border-brand-clay data-[error=true]:focus:ring-brand-clay/80 disabled:cursor-not-allowed disabled:opacity-60',
          className,
        )}
        {...rest}
      />
    )
  },
)

Input.displayName = 'Input'

export { Input }
