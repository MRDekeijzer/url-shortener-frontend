import clsx from 'clsx'
import type { HTMLAttributes, ReactElement } from 'react'

interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: 'sm' | 'md' | 'lg'
  srText?: string
}

const sizeMap: Record<NonNullable<SpinnerProps['size']>, string> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-[3px]',
}

const Spinner = ({ size = 'md', className, srText, ...rest }: SpinnerProps): ReactElement => {
  const sizeClasses = sizeMap[size]

  return (
    <span
      role="status"
      aria-live="polite"
      className={clsx('relative inline-flex items-center justify-center', className)}
      {...rest}
    >
      <span
        className={clsx(
          'animate-spin rounded-full border-transparent border-t-brand-amber',
          sizeClasses,
        )}
      />
      <span className="sr-only">{srText ?? 'Loading'}</span>
    </span>
  )
}

export { Spinner }
