import { useEffect, useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import { useAuthContext } from '@/providers/AuthProvider'
import { useHealthContext } from '@/providers/HealthProvider'
import { useShorten } from '@/hooks/useShorten'
import { useOnline } from '@/hooks/useOnline'
import { addHistoryEntry, readHistory, type HistoryEntry } from '@/lib/storage'
import { UrlForm } from '@/components/UrlForm'
import { ResultCard } from '@/components/ResultCard'
import { Banner } from '@/components/Banner'
import { HistoryList } from '@/components/HistoryList'
import { QrModal } from '@/components/QrModal'
import { Button } from '@/components/Button'
import { AuthForm } from '@/components/AuthForm'
import type { ShortenActionResult } from '@/hooks/useShorten'

const HomePage = (): ReactElement => {
  const auth = useAuthContext()
  const health = useHealthContext()
  const online = useOnline()
  const {
    state: shortenState,
    shorten,
    retry: retryShorten,
    isLoading,
    canRetry,
    attemptsRemaining,
    maxAttempts,
    reset: resetShorten,
  } = useShorten()

  const [history, setHistory] = useState<Array<HistoryEntry>>([])
  const [qrTarget, setQrTarget] = useState<string | null>(null)

  useEffect(() => {
    if (auth.isAuthenticated) {
      setHistory(readHistory())
      return
    }

    setHistory([])
    resetShorten()
    setQrTarget(null)
  }, [auth.isAuthenticated, resetShorten])

  const latestResult = shortenState.data
  const latestShortUrl = latestResult?.shortUrl
  const latestOriginalUrl = latestResult?.originalUrl

  useEffect(() => {
    if (!auth.isAuthenticated) {
      return
    }

    if (shortenState.status === 'success' && latestShortUrl && latestOriginalUrl) {
      const updatedHistory = addHistoryEntry({
        originalUrl: latestOriginalUrl,
        shortUrl: latestShortUrl,
      })
      setHistory(updatedHistory)
    }
  }, [auth.isAuthenticated, shortenState.status, latestOriginalUrl, latestShortUrl])

  const disableForm = !auth.isAuthenticated || health.status !== 'healthy' || !online.isOnline

  const canManualHealthRetry = health.status === 'unhealthy' && health.canRetry

  const healthDescription = useMemo(() => {
    const automaticRetrySeconds = Math.round(health.pollIntervalMs / 1_000)
    const manualMessage = canManualHealthRetry
      ? `Manual retries remaining: ${health.attemptsRemaining}.`
      : 'Manual retries return after the next automatic check.'

    return (
      <div className="space-y-2 text-sm leading-relaxed">
        <p>{health.message ?? 'Checking CodingHamsters services. Hang tight.'}</p>
        <p className="text-xs text-brand-amber/70">
          We retry automatically every {automaticRetrySeconds} seconds. {manualMessage}
        </p>
      </div>
    )
  }, [canManualHealthRetry, health.attemptsRemaining, health.message, health.pollIntervalMs])

  const handleShorten = (url: string): Promise<ShortenActionResult> => shorten(url)

  const handleRetryShorten = (): void => {
    void retryShorten()
  }

  const handleLogout = (): void => {
    auth.logout()
  }

  return (
    <>
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 pb-16 pt-12 sm:pt-16">
        <header className="space-y-4 rounded-3xl border border-brand-slate/60 bg-brand-slate/50 p-8 text-brand-glow shadow-lg backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand-amber/50 px-4 py-1 text-xs uppercase tracking-[0.35em] text-brand-amber/80">
              CodingHamsters
            </span>
            {auth.isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-brand-amber/80">
                  Signed in as <span className="font-semibold text-brand-glow">{auth.username}</span>
                </span>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  Sign out
                </Button>
              </div>
            ) : null}
          </div>

          <h1 className="text-3xl font-semibold sm:text-4xl md:text-5xl">
            Shorter links, cuter delivery.
          </h1>
          <p className="max-w-3xl text-base text-brand-amber/80">
            A production-ready URL shortener crafted for fast teams. Strict validation, resilient
            error handling, and accessible interactions without telemetry, just trust.
          </p>
        </header>

        {!auth.isAuthenticated ? (
          <section className="rounded-3xl border border-brand-slate/60 bg-brand-slate/40 p-6 shadow-xl backdrop-blur-md sm:p-8">
            <div className="mb-6 space-y-2">
              <h2 className="text-xl font-semibold text-brand-glow sm:text-2xl">
                Enter your API credentials
              </h2>
              <p className="text-sm text-brand-amber/80">
                We use HTTP Basic authentication for every request to the CodingHamsters backend.
                Credentials are stored locally in your browser.
              </p>
            </div>
            <AuthForm onSubmit={auth.login} defaultUsername={auth.username} />
          </section>
        ) : (
          <>
            <div className="space-y-3">
              {!online.isOnline ? (
                <Banner
                  variant="offline"
                  title="You are offline"
                  description="Stay online to shorten links. We will resume automatically when your connection returns."
                />
              ) : null}

              {health.status !== 'healthy' ? (
                <Banner
                  variant={health.status === 'unhealthy' ? 'danger' : 'info'}
                  title={
                    health.status === 'unhealthy'
                      ? 'CodingHamsters services are unavailable'
                      : 'Verifying service health'
                  }
                  description={healthDescription}
                  action={
                    health.status === 'unhealthy' ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void health.retry()}
                        disabled={!canManualHealthRetry || health.isChecking}
                      >
                        {health.isChecking
                          ? 'Checking...'
                          : `Retry now (${health.attemptsRemaining} left)`}
                      </Button>
                    ) : undefined
                  }
                />
              ) : null}
            </div>

            <UrlForm
              onSubmit={handleShorten}
              status={shortenState.status}
              error={shortenState.error}
              disabled={disableForm}
              isSubmitting={isLoading}
              attemptsRemaining={attemptsRemaining}
              maxAttempts={maxAttempts}
            />

            {shortenState.status === 'error' && shortenState.error ? (
              <Banner
                variant="warning"
                title="We could not shorten that link"
                description={shortenState.error.message}
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRetryShorten}
                    disabled={!canRetry || isLoading}
                  >
                    {canRetry ? `Retry (${attemptsRemaining} left)` : 'Retry unavailable'}
                  </Button>
                }
              />
            ) : null}

            {shortenState.status === 'success' && latestResult ? (
              <ResultCard
                result={latestResult}
                onShowQr={() => setQrTarget(latestResult.shortUrl)}
              />
            ) : null}

            <section aria-labelledby="history-heading" className="space-y-3">
              <div>
                <h2 id="history-heading" className="text-lg font-semibold text-brand-glow sm:text-xl">
                  Recent activity
                </h2>
                <p className="text-sm text-brand-amber/70">
                  We keep the last five links per browser. Copy or re-open them anytime.
                </p>
              </div>
              <HistoryList entries={history} />
            </section>
          </>
        )}
      </main>

      <QrModal open={Boolean(qrTarget)} shortUrl={qrTarget ?? ''} onClose={() => setQrTarget(null)} />
    </>
  )
}

export { HomePage }
