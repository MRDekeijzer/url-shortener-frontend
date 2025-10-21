import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, type ShortenResponse } from '@/lib/api'
import { useShorten } from '@/hooks/useShorten'

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api')
  return {
    ...actual,
    shorten: vi.fn(),
  }
})

const shortenModule = await import('@/lib/api')
const shortenMock = vi.mocked(shortenModule.shorten)

describe('useShorten', () => {
  beforeEach(() => {
    shortenMock.mockReset()
  })

  it('stores successful shorten result', async () => {
    shortenMock.mockResolvedValueOnce({ shortUrl: 'https://ch.ham/abc123' })

    const { result } = renderHook(() => useShorten())

    await act(async () => {
      const response = await result.current.shorten('https://example.com')
      expect(response.success).toBe(true)
    })

    await waitFor(() => {
      expect(result.current.state.status).toBe('success')
      expect(result.current.state.data?.shortUrl).toBe('https://ch.ham/abc123')
    })
  })

  it('limits retries after repeated failures', async () => {
    shortenMock.mockRejectedValue(
      new ApiError('network', 'network unavailable', { status: 503 }),
    )

    const { result } = renderHook(() => useShorten())

    await act(async () => {
      await result.current.shorten('https://retry.me/one')
      await result.current.shorten('https://retry.me/one')
      await result.current.shorten('https://retry.me/one')
    })

    expect(result.current.state.status).toBe('error')

    const fourthAttempt = await result.current.shorten('https://retry.me/one')

    expect(fourthAttempt.success).toBe(false)
    if (fourthAttempt.success) {
      throw new Error('expected limit error')
    }
    expect(fourthAttempt.error.kind).toBe('limit')
  })

  it('deduplicates concurrent requests for the same URL', async () => {
    let resolveRequest!: (value: ShortenResponse) => void
    const deferred = new Promise<ShortenResponse>((resolve) => {
      resolveRequest = resolve
    })

    shortenMock.mockReturnValueOnce(deferred)

    const { result } = renderHook(() => useShorten())

    const first = result.current.shorten('https://dedupe.test')
    const second = result.current.shorten('https://dedupe.test')

    expect(shortenMock).toHaveBeenCalledTimes(1)
    resolveRequest({ shortUrl: 'https://dedupe.test/short' })

    await expect(first).resolves.toMatchObject({ success: true })
    await expect(second).resolves.toMatchObject({ success: true })
  })
})
