const safeParseUrl = (value: string): URL | null => {
  try {
    return new URL(value)
  } catch {
    return null
  }
}

const stripTrailingSlash = (path: string): string =>
  path.length > 1 ? path.replace(/\/+$/, '') : path

const normaliseForComparison = (value: string): string => {
  const parsed = safeParseUrl(value)

  if (!parsed) {
    return value.trim().toLowerCase()
  }

  const pathname = stripTrailingSlash(parsed.pathname) || '/'
  return `${parsed.protocol}//${parsed.host}${pathname}${parsed.search}${parsed.hash}`.toLowerCase()
}

const urlsMatch = (a: string, b: string): boolean =>
  normaliseForComparison(a) === normaliseForComparison(b)

const getShortCode = (shortUrl: string): string => {
  const parsed = safeParseUrl(shortUrl)

  if (!parsed) {
    return shortUrl
  }

  const segments = parsed.pathname
    .split('/')
    .map((segment) => segment.trim())
    .filter(Boolean)

  return segments.join('/') || parsed.pathname.replace(/^\//, '')
}

export { safeParseUrl, urlsMatch, getShortCode }
