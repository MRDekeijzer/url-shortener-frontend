const AUTH_STORAGE_KEY = 'codingHamsters.auth.credentials'

interface AuthCredentials {
  username: string
  password: string
}

interface NodeBufferLike {
  from: (value: string, encoding: string) => { toString: (encoding: string) => string }
}

let cachedCredentials: AuthCredentials | null = null

const isBrowser = (): boolean =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'

const normaliseCredentials = (credentials: AuthCredentials): AuthCredentials => ({
  username: credentials.username.trim(),
  password: credentials.password,
})

const encodeBase64 = (value: string): string => {
  if (typeof globalThis.btoa === 'function') {
    return globalThis.btoa(unescape(encodeURIComponent(value)))
  }

  const bufferCtor = (globalThis as { Buffer?: NodeBufferLike }).Buffer

  if (bufferCtor) {
    return bufferCtor.from(value, 'utf-8').toString('base64')
  }

  throw new Error('Base64 encoding is not supported in this environment.')
}

const readStoredCredentials = (): AuthCredentials | null => {
  if (!isBrowser()) {
    return cachedCredentials
  }

  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as Partial<AuthCredentials>
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof parsed.username === 'string' &&
      typeof parsed.password === 'string'
    ) {
      return normaliseCredentials({
        username: parsed.username,
        password: parsed.password,
      })
    }
  } catch {
    window.localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  return null
}

const getCredentials = (): AuthCredentials | null => {
  if (cachedCredentials) {
    return cachedCredentials
  }

  const stored = readStoredCredentials()
  cachedCredentials = stored
  return stored
}

const storeCredentials = (credentials: AuthCredentials): void => {
  const normalised = normaliseCredentials(credentials)
  cachedCredentials = normalised

  if (!isBrowser()) {
    return
  }

  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(normalised))
  } catch {
    // Ignore storage write failures (private mode, quota, etc).
  }
}

const clearStoredCredentials = (): void => {
  cachedCredentials = null

  if (!isBrowser()) {
    return
  }

  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY)
  } catch {
    // Ignore removal issues.
  }
}

const buildAuthHeader = (credentials: AuthCredentials): string => {
  const token = encodeBase64(`${credentials.username}:${credentials.password}`)
  return `Basic ${token}`
}

const getAuthorizationHeader = (): string | null => {
  const credentials = getCredentials()
  if (!credentials) {
    return null
  }

  return buildAuthHeader(credentials)
}

export {
  AUTH_STORAGE_KEY,
  getCredentials,
  storeCredentials,
  clearStoredCredentials,
  getAuthorizationHeader,
  buildAuthHeader,
  type AuthCredentials,
}
