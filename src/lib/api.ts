import { getAuthorizationHeader } from '@/lib/auth'

const DEFAULT_TIMEOUT_MS = 3_000
const DEFAULT_API_BASE = 'http://localhost:7000'

type ApiErrorKind = 'timeout' | 'network' | 'http' | 'parse' | 'unknown'

interface ApiErrorOptions {
  status?: number
  data?: unknown
  cause?: unknown
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  timeoutMs?: number
  body?: unknown
}

interface HealthResponse {
  status: string
}

interface ShortenResponse {
  shortUrl: string
}

interface ShortenPayload {
  url: string
}

const apiBase: string = (() => {
  const rawBase = import.meta.env.VITE_API_BASE ?? DEFAULT_API_BASE
  return rawBase.replace(/\/+$/, '')
})()

class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly data?: unknown

  constructor(kind: ApiErrorKind, message: string, options: ApiErrorOptions = {}) {
    super(message, { cause: options.cause })
    this.name = 'ApiError'
    this.kind = kind
    this.status = options.status
    this.data = options.data
    Object.setPrototypeOf(this, new.target.prototype)
  }
}

const isAbortError = (error: unknown): boolean => {
  return error instanceof DOMException && error.name === 'AbortError'
}

const isApiError = (value: unknown): value is ApiError => value instanceof ApiError

const toApiUrl = (path: string): string => {
  if (/^https?:\/\//i.test(path)) {
    return path
  }
  return `${apiBase}${path.startsWith('/') ? path : `/${path}`}`
}

const withTimeoutSignal = (timeoutMs: number): { signal: AbortSignal; cancel: () => void } => {
  const controller = new AbortController()
  const timeoutId = globalThis.setTimeout(() => {
    controller.abort()
  }, timeoutMs)

  return {
    signal: controller.signal,
    cancel: () => {
      globalThis.clearTimeout(timeoutId)
    },
  }
}

const safeJsonParse = (raw: string, status: number): unknown => {
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as unknown
  } catch (error) {
    throw new ApiError(
      'parse',
      'Received an unexpected response from the server.',
      { status, cause: error },
    )
  }
}

const request = async <T>(
  path: string,
  { timeoutMs = DEFAULT_TIMEOUT_MS, headers, body, method = 'GET', ...init }: RequestOptions = {},
): Promise<T> => {
  const hasJsonBody = body !== undefined && body !== null
  const requestHeaders = new Headers({ Accept: 'application/json' })

  if (headers) {
    const incoming = new Headers(headers)
    incoming.forEach((value, key) => {
      requestHeaders.set(key, value)
    })
  }

  if (hasJsonBody) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  const authorization = getAuthorizationHeader()
  if (authorization) {
    requestHeaders.set('Authorization', authorization)
  }

  const { signal, cancel } = withTimeoutSignal(timeoutMs)

  try {
    const response = await fetch(toApiUrl(path), {
      method,
      headers: requestHeaders,
      body: hasJsonBody ? JSON.stringify(body) : undefined,
      credentials: 'same-origin',
      signal,
      ...init,
    })

    const text = await response.text()
    const data = safeJsonParse(text, response.status)

    if (!response.ok) {
      const message =
        typeof data === 'object' &&
        data !== null &&
        'message' in data &&
        typeof (data as Record<string, unknown>).message === 'string'
          ? ((data as Record<string, unknown>).message as string)
          : `Request failed with status ${response.status}.`

      throw new ApiError('http', message, { status: response.status, data })
    }

    return data as T
  } catch (error) {
    if (isAbortError(error)) {
      throw new ApiError('timeout', 'The request timed out.', { cause: error })
    }

    if (error instanceof ApiError) {
      throw error
    }

    if (error instanceof TypeError) {
      throw new ApiError('network', 'Unable to reach the server.', { cause: error })
    }

    throw new ApiError('unknown', 'Something went wrong.', { cause: error as Error })
  } finally {
    cancel()
  }
}

const assertHealthResponse = (payload: unknown): HealthResponse => {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'status' in payload &&
    typeof (payload as Record<string, unknown>).status === 'string'
  ) {
    return payload as HealthResponse
  }

  throw new ApiError('parse', 'Health response is malformed.')
}

const assertShortenResponse = (payload: unknown): ShortenResponse => {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'shortUrl' in payload &&
    typeof (payload as Record<string, unknown>).shortUrl === 'string'
  ) {
    return payload as ShortenResponse
  }

  throw new ApiError('parse', 'Shorten response is malformed.')
}

const health = async (): Promise<HealthResponse> => {
  const response = await request<HealthResponse>('/api/health')
  return assertHealthResponse(response)
}

const shorten = async (payload: ShortenPayload): Promise<ShortenResponse> => {
  const response = await request<ShortenResponse>('/api/shorten', {
    method: 'POST',
    body: payload,
  })

  return assertShortenResponse(response)
}

export type { ShortenPayload, ShortenResponse, HealthResponse, ApiErrorKind }
export { health, shorten, ApiError, isApiError, DEFAULT_API_BASE, DEFAULT_TIMEOUT_MS }
