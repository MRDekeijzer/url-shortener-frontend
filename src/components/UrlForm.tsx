import { useEffect, useId, useMemo, useState } from 'react'
import type { FormEvent, ReactElement } from 'react'
import { Link2 } from 'lucide-react'
import { Button } from './Button'
import { Input } from './Input'
import {
  type UrlValidationError,
  UrlValidationErrorCode,
  validateUrl,
  MAX_URL_LENGTH,
} from '@/lib/validation'
import type { ShortenActionResult, ShortenError, ShortenState } from '@/hooks/useShorten'

interface UrlFormProps {
  onSubmit: (url: string) => Promise<ShortenActionResult>
  status: ShortenState['status']
  error?: ShortenError
  disabled?: boolean
  isSubmitting: boolean
  attemptsRemaining: number
  maxAttempts: number
}

const UrlForm = ({
  onSubmit,
  status,
  error,
  disabled = false,
  isSubmitting,
  attemptsRemaining,
  maxAttempts,
}: UrlFormProps): ReactElement => {
  const [value, setValue] = useState<string>('')
  const [clientErrors, setClientErrors] = useState<Array<UrlValidationError>>([])
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const inputId = useId()

  useEffect(() => {
    if (status === 'success') {
      setValue('')
      setStatusMessage('Short URL generated successfully.')
    } else if (status === 'error' && error) {
      setStatusMessage(error.message)
    }
  }, [status, error])

  const helperText = useMemo(() => {
    if (attemptsRemaining <= 0) {
      return 'Retry limit reached. Please wait or refresh before trying again.'
    }

    if (attemptsRemaining < maxAttempts) {
      return `${attemptsRemaining} attempt${attemptsRemaining === 1 ? '' : 's'} remaining.`
    }

    return 'Enter a full URL including https://'
  }, [attemptsRemaining, maxAttempts])

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    const validation = validateUrl(value)
    if (!validation.valid) {
      setClientErrors(validation.errors)
      return
    }

    setClientErrors([])
    setStatusMessage(null)
    void onSubmit(validation.value)
  }

  const hasClientError = clientErrors.length > 0
  const firstError = clientErrors[0]
  const errorMessage =
    firstError?.code === UrlValidationErrorCode.TooLong
      ? `Please keep URLs under ${MAX_URL_LENGTH.toLocaleString()} characters.`
      : firstError?.message

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-brand-slate/60 bg-brand-slate/40 p-6 shadow-xl backdrop-blur-md sm:p-8"
      aria-labelledby="url-form-heading"
      noValidate
    >
      <div>
        <h2 id="url-form-heading" className="text-xl font-semibold text-brand-glow sm:text-2xl">
          Shorten a URL
        </h2>
        <p className="mt-1 text-sm text-brand-amber/80">
          CodingHamsters keeps only the essentials. No accounts, no tracking-just clean, reliable
          links.
        </p>
      </div>

      <div className="relative">
        <label htmlFor={inputId} className="sr-only">
          URL to shorten
        </label>
        <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-brand-amber/80">
          <Link2 className="h-4 w-4" aria-hidden />
        </div>
        <Input
          id={inputId}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="https://example.com/hamsters?ref=code"
          hasError={hasClientError}
          disabled={disabled || isSubmitting || attemptsRemaining <= 0}
          aria-invalid={hasClientError}
          aria-describedby={hasClientError ? `${inputId}-error` : undefined}
          className="pl-9 text-base"
          maxLength={MAX_URL_LENGTH}
          autoComplete="off"
          inputMode="url"
        />
        <div className="mt-2 text-xs text-brand-amber/70">{helperText}</div>
        {hasClientError ? (
          <p id={`${inputId}-error`} className="mt-2 text-sm text-brand-clay">
            {errorMessage}
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button
          type="submit"
          size="lg"
          isLoading={isSubmitting}
          disabled={disabled || isSubmitting || attemptsRemaining <= 0}
        >
          Shorten URL
        </Button>
        <p className="text-xs text-brand-amber/70">
          Attempts used: {maxAttempts - attemptsRemaining} / {maxAttempts}
        </p>
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </div>
    </form>
  )
}

export { UrlForm }
