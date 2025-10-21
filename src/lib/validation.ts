const MAX_URL_LENGTH = 2_048
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:'])

const UrlValidationErrorCode = {
  Required: 'required',
  TooLong: 'too_long',
  Invalid: 'invalid',
  Protocol: 'protocol',
} as const

type UrlValidationErrorCodeValue =
  (typeof UrlValidationErrorCode)[keyof typeof UrlValidationErrorCode]

interface UrlValidationError {
  code: UrlValidationErrorCodeValue
  message: string
}

interface UrlValidationResult {
  valid: boolean
  errors: Array<UrlValidationError>
  value: string
}

const normaliseUrlInput = (input: string): string => input.trim()

const validateUrl = (input: string): UrlValidationResult => {
  const value = normaliseUrlInput(input)
  const errors: Array<UrlValidationError> = []

  if (!value) {
    errors.push({
      code: UrlValidationErrorCode.Required,
      message: 'Please enter a URL to shorten.',
    })

    return { valid: false, errors, value }
  }

  if (value.length > MAX_URL_LENGTH) {
    errors.push({
      code: UrlValidationErrorCode.TooLong,
      message: 'That URL is a little too long. Please try a shorter link.',
    })
  }

  let parsedUrl: URL | null = null
  try {
    parsedUrl = new URL(value)
  } catch {
    errors.push({
      code: UrlValidationErrorCode.Invalid,
      message: 'That does not look like a valid URL. Include the protocol (https://).',
    })
  }

  if (parsedUrl && !ALLOWED_PROTOCOLS.has(parsedUrl.protocol)) {
    errors.push({
      code: UrlValidationErrorCode.Protocol,
      message: 'Only secure http and https URLs are supported.',
    })
  }

  return {
    valid: errors.length === 0,
    errors,
    value,
  }
}

export {
  validateUrl,
  normaliseUrlInput,
  MAX_URL_LENGTH,
  UrlValidationErrorCode,
  type UrlValidationError,
  type UrlValidationErrorCodeValue,
  type UrlValidationResult,
}

