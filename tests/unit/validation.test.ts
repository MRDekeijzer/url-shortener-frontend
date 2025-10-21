import { describe, expect, it } from 'vitest'
import {
  MAX_URL_LENGTH,
  UrlValidationErrorCode,
  validateUrl,
} from '@/lib/validation'

describe('validateUrl', () => {
  it('requires a value', () => {
    const result = validateUrl('   ')

    expect(result.valid).toBe(false)
    expect(result.errors[0]).toMatchObject({
      code: UrlValidationErrorCode.Required,
    })
  })

  it('rejects URLs longer than the limit', () => {
    const longUrl = `https://codinghamsters.dev/${'x'.repeat(MAX_URL_LENGTH)}`
    const result = validateUrl(longUrl)

    expect(result.valid).toBe(false)
    expect(result.errors.some((error) => error.code === UrlValidationErrorCode.TooLong)).toBe(true)
  })

  it('rejects unsupported protocols', () => {
    const result = validateUrl('ftp://example.com/resource')

    expect(result.valid).toBe(false)
    expect(result.errors.some((error) => error.code === UrlValidationErrorCode.Protocol)).toBe(true)
  })

  it('accepts a valid https URL', () => {
    const result = validateUrl('https://example.com/path?foo=bar')

    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })
})
