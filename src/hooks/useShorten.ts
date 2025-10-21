
import { useCallback, useMemo, useRef, useState } from 'react'
import { type ApiErrorKind, isApiError, shorten } from '@/lib/api'
import { urlsMatch } from '@/lib/url'

type ShortenStatus = 'idle' | 'loading' | 'success' | 'error'
type ShortenErrorKind = ApiErrorKind | 'limit'

interface ShortenSuccess {
  originalUrl: string
  shortUrl: string
  completedAt: number
}

interface ShortenError {
  kind: ShortenErrorKind
  message: string
  status?: number
}

interface ShortenSuccessResult {
  success: true
  data: ShortenSuccess
}

interface ShortenErrorResult {
  success: false
  error: ShortenError
}

type ShortenActionResult = ShortenSuccessResult | ShortenErrorResult

interface ShortenState {
  status: ShortenStatus
  attemptCount: number
  data?: ShortenSuccess
  error?: ShortenError
  lastUrl?: string
}

interface ShortenHook {
  state: ShortenState
  shorten: (url: string) => Promise<ShortenActionResult>
  retry: () => Promise<ShortenActionResult>
  reset: () => void
  isLoading: boolean
  canRetry: boolean
  attemptsRemaining: number
  hasResult: boolean
  maxAttempts: number
}

const MAX_SHORTEN_ATTEMPTS = 3

const initialState: ShortenState = {
  status: 'idle',
  attemptCount: 0,
  data: undefined,
  error: undefined,
  lastUrl: undefined,
}

const createShortenError = (error: unknown): ShortenError => {
  if (!isApiError(error)) {
    return {
      kind: 'unknown',
      message: 'Something went wrong while shortening the URL.',
    }
  }

  const baseMessages: Record<ApiErrorKind, string> = {
    timeout: 'The request timed out. Please try again.',
    network: 'Unable to reach the server. Check your connection and retry.',
    http: 'The server could not shorten that URL. Double-check and try again.',
    parse: 'Received an unexpected response from the server.',
    unknown: 'Something went wrong while shortening the URL.',
  }

  let message = baseMessages[error.kind]

  if (error.kind === 'http') {
    if (error.status === 400) {
      message = 'The URL looks invalid. Please fix it and try again.'
    } else if (error.status === 429) {
      message = 'We are receiving too many requests. Please slow down and try shortly.'
    } else if (error.status && error.status >= 500) {
      message = 'CodingHamsters servers are having trouble. Please try again soon.'
    }
  }

  return {
    kind: error.kind,
    message,
    status: error.status,
  }
}

const useShorten = (): ShortenHook => {
  const [state, setState] = useState<ShortenState>(initialState)
  const attemptCountRef = useRef<number>(0)
  const inFlightUrlRef = useRef<string | null>(null)
  const pendingPromiseRef = useRef<Promise<ShortenActionResult> | null>(null)
  const lastUrlRef = useRef<string | undefined>(undefined)
  const actionUrlRef = useRef<string | null>(null)

  const reset = useCallback((): void => {
    pendingPromiseRef.current = null
    inFlightUrlRef.current = null
    lastUrlRef.current = undefined
    actionUrlRef.current = null
    attemptCountRef.current = 0
    setState(initialState)
  }, [])

  const startRequest = (url: string): void => {
    setState((prev) => ({
      ...prev,
      status: 'loading',
      attemptCount: attemptCountRef.current,
      lastUrl: url,
      error: undefined,
    }))
  }

  const finishSuccess = (payload: ShortenSuccess): void => {
    setState({
      status: 'success',
      attemptCount: attemptCountRef.current,
      data: payload,
      error: undefined,
      lastUrl: payload.originalUrl,
    })
  }

  const finishError = (error: ShortenError, lastUrl: string): void => {
    setState({
      status: 'error',
      attemptCount: attemptCountRef.current,
      data: undefined,
      error,
      lastUrl,
    })
  }

  const runShorten = useCallback(
    (inputUrl: string): Promise<ShortenActionResult> => {
      const submittedUrl = inputUrl.trim()
      if (!submittedUrl) {
        return Promise.resolve({
          success: false,
          error: {
            kind: 'unknown',
            message: 'Please provide a URL to shorten.',
          },
        })
      }

      if (
        inFlightUrlRef.current &&
        urlsMatch(inFlightUrlRef.current, submittedUrl) &&
        pendingPromiseRef.current
      ) {
        return pendingPromiseRef.current
      }

      if (!actionUrlRef.current || !urlsMatch(actionUrlRef.current, submittedUrl)) {
        attemptCountRef.current = 0
        actionUrlRef.current = submittedUrl
      }

      if (attemptCountRef.current >= MAX_SHORTEN_ATTEMPTS) {
        const limitError: ShortenError = {
          kind: 'limit',
          message: 'Retry limit reached. Please wait or try another URL.',
        }
        finishError(limitError, submittedUrl)
        return Promise.resolve({ success: false, error: limitError })
      }

      attemptCountRef.current += 1
      inFlightUrlRef.current = submittedUrl
      startRequest(submittedUrl)

      const requestPromise = shorten({ url: submittedUrl })
        .then((response) => {
          const payload: ShortenSuccess = {
            originalUrl: submittedUrl,
            shortUrl: response.shortUrl,
            completedAt: Date.now(),
          }
          finishSuccess(payload)
          lastUrlRef.current = submittedUrl
          actionUrlRef.current = null
          return { success: true, data: payload } as const
        })
        .catch((error: unknown) => {
          const normalisedError = createShortenError(error)
          finishError(normalisedError, submittedUrl)
          lastUrlRef.current = submittedUrl
          actionUrlRef.current = submittedUrl
          return { success: false, error: normalisedError } as const
        })
        .finally(() => {
          inFlightUrlRef.current = null
          pendingPromiseRef.current = null
        })

      pendingPromiseRef.current = requestPromise
      return requestPromise
    },
    [],
  )

  const retry = useCallback((): Promise<ShortenActionResult> => {
    if (!state.lastUrl) {
      return Promise.resolve({
        success: false,
        error: {
          kind: 'unknown',
          message: 'Nothing to retry yet.',
        },
      } as const)
    }

    return runShorten(state.lastUrl)
  }, [runShorten, state.lastUrl])

  const derived = useMemo(() => {
    const attemptsRemaining = Math.max(0, MAX_SHORTEN_ATTEMPTS - state.attemptCount)
    return {
      isLoading: state.status === 'loading',
      canRetry: attemptsRemaining > 0,
      attemptsRemaining,
      hasResult: state.status === 'success',
    }
  }, [state.status, state.attemptCount])

  return {
    state,
    shorten: runShorten,
    retry,
    reset,
    maxAttempts: MAX_SHORTEN_ATTEMPTS,
    ...derived,
  }
}

export { useShorten, MAX_SHORTEN_ATTEMPTS }
export type {
  ShortenActionResult,
  ShortenError,
  ShortenErrorKind,
  ShortenHook,
  ShortenState,
  ShortenSuccess,
}
