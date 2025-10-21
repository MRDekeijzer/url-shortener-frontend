import { useEffect, useMemo, useRef } from 'react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactPortal,
} from 'react'
import { createPortal } from 'react-dom'
import { QRCodeCanvas } from 'qrcode.react'
import { X, Download } from 'lucide-react'
import { Button } from './Button'

interface QrModalProps {
  open: boolean
  shortUrl: string
  onClose: () => void
}

const QrModal = ({ open, shortUrl, onClose }: QrModalProps): ReactPortal | null => {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const downloadButtonRef = useRef<HTMLButtonElement>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (!open) {
      return
    }

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  const dialog = useMemo(() => {
    if (!open) {
      return null
    }

    const handleBackdropClick = (event: ReactMouseEvent<HTMLDivElement>): void => {
      if (event.target === event.currentTarget) {
        onClose()
      }
    }

    const handleDownload = (): void => {
      const canvas = canvasRef.current
      if (!canvas) {
        return
      }

      try {
        const dataUrl = canvas.toDataURL('image/png')
        const anchor = document.createElement('a')
        anchor.href = dataUrl
        anchor.download = 'codinghamsters-short-url.png'
        anchor.click()
      } catch {
        // Swallow download errors quietly.
      }
    }

    const keepFocusInModal = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
      if (event.key !== 'Tab') {
        return
      }

      const focusable = [closeButtonRef.current, downloadButtonRef.current].filter(
        Boolean,
      ) as Array<HTMLButtonElement>
      if (focusable.length === 0) {
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey) {
        if (document.activeElement === first) {
          last.focus()
          event.preventDefault()
        }
      } else if (document.activeElement === last) {
        first.focus()
        event.preventDefault()
      }
    }

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/80 px-4 backdrop-blur-sm"
        role="presentation"
        onMouseDown={handleBackdropClick}
        onKeyDown={keepFocusInModal}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
          className="relative w-full max-w-md rounded-3xl border border-brand-slate/60 bg-brand-slate/70 p-6 text-brand-glow shadow-2xl"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="qr-modal-title" className="text-xl font-semibold text-brand-glow">
                Share via QR code
              </h2>
              <p className="mt-1 text-sm text-brand-amber/80 break-all">{shortUrl}</p>
            </div>
            <Button
              ref={closeButtonRef}
              variant="ghost"
              size="sm"
              onClick={onClose}
              aria-label="Close QR code modal"
              leftIcon={<X className="h-4 w-4" aria-hidden />}
            >
              Close
            </Button>
          </div>

          <div className="mt-6 flex justify-center rounded-2xl bg-brand-charcoal/80 p-6 shadow-inner">
            <QRCodeCanvas
              value={shortUrl}
              size={220}
              level="M"
              includeMargin
              bgColor="#2A2E31"
              fgColor="#F9F8A8"
              ref={canvasRef}
            />
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              ref={downloadButtonRef}
              variant="secondary"
              size="sm"
              onClick={handleDownload}
              leftIcon={<Download className="h-4 w-4" aria-hidden />}
            >
              Download PNG
            </Button>
          </div>
        </div>
      </div>
    )
  }, [open, onClose, shortUrl])

  if (!open || dialog === null) {
    return null
  }

  return createPortal(dialog, document.body)
}

export { QrModal }
