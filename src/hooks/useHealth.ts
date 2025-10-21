import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, type ApiErrorKind, health, isApiError } from '@/lib/api'

type HealthStatus = 'checking' | 'healthy' | 'unhealthy'

interface HealthState {
  status: HealthStatus
  isChecking: boolean
  message?: string
  lastCheckedAt?: number
  error?: ApiError
}

type HealthCheckSource = 'initial' | 'manual' | 'poll'

interface HealthHook extends HealthState {
  retry: () => Promise<boolean>
  canRetry: boolean
  attemptsRemaining: number
  manualAttempts: number
  pollIntervalMs: number
}

interface UseHealthOptions {
  enabled?: boolean
}

const HEALTH_POLL_INTERVAL_MS = 30_000
const MAX_MANUAL_RETRIES = 2

const initialState: HealthState = {
  status: 'checking',
  isChecking: false,
  message: undefined,
  lastCheckedAt: undefined,
  error: undefined,
}

const describeHealthError = (error: unknown): string => {
  if (!isApiError(error)) {
    return 'CodingHamsters services are unavailable. We will retry automatically.'
  }

  const descriptions: Record<ApiErrorKind, string> = {
    timeout: 'Health check timed out. We will retry automatically.',
    network: 'Unable to reach CodingHamsters services. Please check your connection.',
    http: 'CodingHamsters services are temporarily unavailable. We will keep watching.',
    parse: 'Received an unexpected response from the health endpoint.',
    unknown: 'Something went wrong while checking system health.',
  }

  return descriptions[error.kind]
}

const useHealth = ({ enabled = true }: UseHealthOptions = {}): HealthHook => {
  const [state, setState] = useState<HealthState>(initialState)
  const [manualAttempts, setManualAttempts] = useState<number>(0)
  const stateRef = useRef<HealthState>(initialState)
  const checkingRef = useRef<boolean>(false)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  const runCheck = useCallback(
    async (source: HealthCheckSource): Promise<boolean> => {
      if (!enabled) {
        return false
      }

      if (checkingRef.current) {
        return stateRef.current.status === 'healthy'
      }

      checkingRef.current = true

      if (source === 'poll') {
        setManualAttempts(0)
      }

      setState((prev) => ({
        ...prev,
        status: prev.status === 'healthy' ? 'healthy' : 'checking',
        isChecking: true,
      }))

      try {
        const response = await health()
        const serviceHealthy = response.status.toLowerCase() === 'ok'

        if (!serviceHealthy) {
          throw new ApiError('http', 'Service reported as unhealthy.', {
            status: 503,
            data: response,
          })
        }

        setManualAttempts(0)
        setState({
          status: 'healthy',
          isChecking: false,
          message: undefined,
          lastCheckedAt: Date.now(),
          error: undefined,
        })

        return true
      } catch (error) {
        const apiError = isApiError(error) ? error : undefined

        setState({
          status: 'unhealthy',
          isChecking: false,
          message: describeHealthError(error),
          lastCheckedAt: Date.now(),
          error: apiError,
        })

        return false
      } finally {
        checkingRef.current = false
      }
    },
    [enabled],
  )

  const resetState = useCallback(() => {
    checkingRef.current = false
    setManualAttempts(0)
    setState(initialState)
  }, [])

  const retry = useCallback(async (): Promise<boolean> => {
    if (!enabled || manualAttempts >= MAX_MANUAL_RETRIES || checkingRef.current) {
      return false
    }

    const nextAttempts = manualAttempts + 1
    setManualAttempts(nextAttempts)

    const didRecover = await runCheck('manual')
    return didRecover
  }, [enabled, manualAttempts, runCheck])

  useEffect(() => {
    if (!enabled) {
      resetState()
      return
    }

    void runCheck('initial')
  }, [enabled, resetState, runCheck])

  useEffect(() => {
    if (!enabled || state.status === 'healthy') {
      return
    }

    const intervalId = globalThis.setInterval(() => {
      void runCheck('poll')
    }, HEALTH_POLL_INTERVAL_MS)

    return (): void => {
      globalThis.clearInterval(intervalId)
    }
  }, [enabled, runCheck, state.status])

  const { canRetry, attemptsRemaining } = useMemo(() => {
    const remaining = Math.max(0, MAX_MANUAL_RETRIES - manualAttempts)
    return {
      canRetry: enabled && manualAttempts < MAX_MANUAL_RETRIES,
      attemptsRemaining: remaining,
    }
  }, [enabled, manualAttempts])

  return {
    ...state,
    retry,
    canRetry,
    attemptsRemaining,
    manualAttempts,
    pollIntervalMs: HEALTH_POLL_INTERVAL_MS,
  }
}

export { useHealth, MAX_MANUAL_RETRIES, HEALTH_POLL_INTERVAL_MS }
export type { HealthStatus, HealthState, HealthHook, UseHealthOptions }
