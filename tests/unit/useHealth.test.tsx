import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/api'
import { useHealth } from '@/hooks/useHealth'

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api')
  return {
    ...actual,
    health: vi.fn(),
  }
})

const { health: healthMock } = await import('@/lib/api')

describe('useHealth', () => {
  beforeEach(() => {
    vi.mocked(healthMock).mockReset()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('marks the service as healthy after a successful check', async () => {
    vi.mocked(healthMock).mockResolvedValueOnce({ status: 'ok' })

    const { result } = renderHook(() => useHealth())

    await waitFor(() => expect(result.current.status).toBe('healthy'))
    expect(result.current.isChecking).toBe(false)
    expect(result.current.canRetry).toBe(true)
  })

  it('surfaces unhealthy state and allows manual retry attempts', async () => {
    vi.mocked(healthMock)
      .mockResolvedValueOnce({ status: 'down' })
      .mockRejectedValueOnce(new ApiError('network', 'offline'))
      .mockResolvedValueOnce({ status: 'ok' })

    const { result } = renderHook(() => useHealth())

    await waitFor(() => expect(result.current.status).toBe('unhealthy'))
    expect(result.current.canRetry).toBe(true)
    expect(result.current.manualAttempts).toBe(0)

    await act(async () => {
      const success = await result.current.retry()
      expect(success).toBe(false)
    })

    expect(result.current.manualAttempts).toBe(1)
    expect(result.current.canRetry).toBe(true)

    await act(async () => {
      const success = await result.current.retry()
      expect(success).toBe(true)
    })

    expect(result.current.status).toBe('healthy')
    expect(result.current.manualAttempts).toBe(0)
  })
})
