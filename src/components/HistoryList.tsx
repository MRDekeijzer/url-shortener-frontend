import { useState } from 'react'
import type { ReactElement } from 'react'
import { Clock, Copy, ExternalLink, Check } from 'lucide-react'
import { Button } from './Button'
import { copyText } from '@/lib/clipboard'
import type { HistoryEntry } from '@/lib/storage'

interface HistoryListProps {
  entries: Array<HistoryEntry>
}

const HistoryList = ({ entries }: HistoryListProps): ReactElement => {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = async (entry: HistoryEntry): Promise<void> => {
    const didCopy = await copyText(entry.shortUrl)
    if (didCopy) {
      setCopiedId(entry.id)
      window.setTimeout(() => setCopiedId(null), 2_000)
    }
  }

  if (entries.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-brand-slate/50 bg-brand-slate/30 p-6 text-sm text-brand-amber/80">
        <p className="flex items-center gap-2">
          <Clock className="h-4 w-4" aria-hidden />
          Your latest results will appear here for quick access.
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-4" aria-label="Recent shortened URLs">
      {entries.map((entry) => (
        <article
          key={entry.id}
          className="rounded-2xl border border-brand-slate/50 bg-brand-slate/40 p-4 shadow-sm"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm uppercase tracking-wide text-brand-amber/70">Short link</p>
              <a
                href={entry.shortUrl}
                className="break-all text-base font-semibold text-brand-glow underline underline-offset-4 hover:text-brand-amber focus:outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-brand-amber/60"
                target="_blank"
                rel="noopener noreferrer"
              >
                {entry.shortUrl}
              </a>
              <p className="mt-1 break-all text-xs text-brand-amber/70" title={entry.originalUrl}>
                {entry.originalUrl}
              </p>
            </div>
            <div className="flex flex-shrink-0 gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void handleCopy(entry)}
                leftIcon={
                  copiedId === entry.id ? (
                    <Check className="h-4 w-4" aria-hidden />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden />
                  )
                }
              >
                {copiedId === entry.id ? 'Copied' : 'Copy'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open(entry.shortUrl, '_blank', 'noopener,noreferrer')}
                aria-label="Open short link"
                leftIcon={<ExternalLink className="h-4 w-4" aria-hidden />}
              >
                Open
              </Button>
            </div>
          </div>
        </article>
      ))}
      <div className="sr-only" role="status" aria-live="polite">
        {copiedId ? 'Short link copied to clipboard.' : null}
      </div>
    </section>
  )
}

export { HistoryList }
