import { useEffect, useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import { Copy, ExternalLink, QrCode, Check } from 'lucide-react'
import { Button } from './Button'
import { copyText } from '@/lib/clipboard'
import { getShortCode } from '@/lib/url'
import type { ShortenSuccess } from '@/hooks/useShorten'

interface ResultCardProps {
  result: ShortenSuccess
  onShowQr: () => void
}

type CopyStatus = 'idle' | 'success' | 'error'

const ResultCard = ({ result, onShowQr }: ResultCardProps): ReactElement => {
  const [linkStatus, setLinkStatus] = useState<CopyStatus>('idle')
  const [codeStatus, setCodeStatus] = useState<CopyStatus>('idle')

  const shortCode = useMemo(() => getShortCode(result.shortUrl), [result.shortUrl])

  useEffect(() => {
    setLinkStatus('idle')
    setCodeStatus('idle')
  }, [result.shortUrl])

  const handleCopy = async (value: string, setter: (status: CopyStatus) => void): Promise<void> => {
    try {
      const didCopy = await copyText(value)
      setter(didCopy ? 'success' : 'error')
    } catch {
      setter('error')
    } finally {
      window.setTimeout(() => setter('idle'), 2_000)
    }
  }

  const openShortUrl = (): void => {
    window.open(result.shortUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <section
      className="w-full rounded-3xl border border-brand-slate/60 bg-brand-slate/40 p-6 shadow-lg backdrop-blur-md sm:p-8"
      aria-labelledby="short-url-heading"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-widest text-brand-amber/90">Short URL</p>
          <a
            id="short-url-heading"
            href={result.shortUrl}
            className="break-all text-2xl font-semibold text-brand-glow underline underline-offset-4 hover:text-brand-amber focus:outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-brand-amber/70"
            target="_blank"
            rel="noopener noreferrer"
          >
            {result.shortUrl}
          </a>
          <p className="text-sm text-brand-amber/80">
            Original:{' '}
            <span className="break-all font-medium text-brand-glow" title={result.originalUrl}>
              {result.originalUrl}
            </span>
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={openShortUrl}
          aria-label="Open short link in a new tab"
          leftIcon={<ExternalLink className="h-4 w-4" aria-hidden />}
        >
          Open
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button
          variant="primary"
          size="sm"
          onClick={() => void handleCopy(result.shortUrl, setLinkStatus)}
          leftIcon={
            linkStatus === 'success' ? (
              <Check className="h-4 w-4" aria-hidden />
            ) : (
              <Copy className="h-4 w-4" aria-hidden />
            )
          }
        >
          {linkStatus === 'success' ? 'Copied link' : 'Copy link'}
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => void handleCopy(shortCode, setCodeStatus)}
          leftIcon={
            codeStatus === 'success' ? (
              <Check className="h-4 w-4" aria-hidden />
            ) : (
              <Copy className="h-4 w-4" aria-hidden />
            )
          }
        >
          {codeStatus === 'success' ? 'Copied code' : 'Copy short code'}
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onShowQr}
          leftIcon={<QrCode className="h-4 w-4" aria-hidden />}
        >
          QR code
        </Button>
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {linkStatus === 'success' ? 'Short link copied' : null}
        {codeStatus === 'success' ? 'Short code copied' : null}
        {linkStatus === 'error' || codeStatus === 'error'
          ? 'Copy failed. Please try again.'
          : null}
      </div>
    </section>
  )
}

export { ResultCard }
