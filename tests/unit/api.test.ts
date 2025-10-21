import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_TIMEOUT_MS, health, shorten } from '@/lib/api'

const okResponse = (body: unknown, init?: ResponseInit): Response =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })

describe('api client', () => {
  const fetchSpy = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchSpy.mockReset()
    vi.stubGlobal('fetch', fetchSpy)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('returns health status when request succeeds', async () => {
    fetchSpy.mockResolvedValueOnce(okResponse({ status: 'ok' }))

    const result = await health()

    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:7000/api/health',
      expect.objectContaining({
        method: 'GET',
      }),
    )
    expect(result).toEqual({ status: 'ok' })
  })

  it('throws ApiError when request fails with non-ok status', async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'down' }), { status: 503 }),
    )

    await expect(health()).rejects.toMatchObject({
      kind: 'http',
      status: 503,
    })
  })

  it('throws timeout error when request exceeds threshold', async () => {
    vi.useFakeTimers()
    fetchSpy.mockImplementationOnce(
      (
        _input: Parameters<typeof fetch>[0],
        init?: Parameters<typeof fetch>[1],
      ): Promise<Response> => {
        const signal = init?.signal

        return new Promise<Response>((_resolve, reject) => {
          const abortHandler = (): void => {
            signal?.removeEventListener('abort', abortHandler)
            reject(new DOMException('Aborted', 'AbortError'))
          }

          signal?.addEventListener('abort', abortHandler)
        })
      },
    )

    const shortenPromise = shorten({ url: 'https://example.com' })

    vi.advanceTimersByTime(DEFAULT_TIMEOUT_MS + 100)

    await expect(shortenPromise).rejects.toMatchObject({
      kind: 'timeout',
    })
  })

  it('throws parse error for malformed JSON', async () => {
    fetchSpy.mockResolvedValueOnce(new Response('<html></html>', { status: 200 }))

    await expect(shorten({ url: 'https://example.com' })).rejects.toMatchObject({
      kind: 'parse',
    })
  })
})
