import clsx from 'clsx'
import type { ReactElement, ReactNode } from 'react'
import {
  AlertTriangle,
  Info,
  ShieldAlert,
  WifiOff,
  type LucideIcon,
  CheckCircle2,
} from 'lucide-react'

type BannerVariant = 'info' | 'warning' | 'danger' | 'offline' | 'success'

interface BannerProps {
  title: string
  description?: ReactNode
  action?: ReactNode
  variant?: BannerVariant
  className?: string
}

const iconMap: Record<BannerVariant, LucideIcon> = {
  info: Info,
  warning: AlertTriangle,
  danger: ShieldAlert,
  offline: WifiOff,
  success: CheckCircle2,
}

const colorMap: Record<BannerVariant, string> = {
  info: 'bg-brand-slate/60 text-brand-glow border border-brand-amber/40',
  warning: 'bg-brand-clay/30 text-brand-glow border border-brand-amber/50',
  danger: 'bg-brand-clay/40 text-brand-glow border border-brand-clay',
  offline: 'bg-brand-slate/80 text-brand-glow border border-brand-amber/40',
  success: 'bg-brand-amber/30 text-brand-charcoal border border-brand-amber/60',
}

const Banner = ({
  title,
  description,
  action,
  variant = 'info',
  className,
}: BannerProps): ReactElement => {
  const Icon = iconMap[variant]

  return (
    <section
      className={clsx(
        'flex w-full items-start gap-4 rounded-2xl px-4 py-4 shadow-md sm:px-6',
        colorMap[variant],
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <Icon className="mt-1 h-5 w-5 flex-shrink-0" aria-hidden />
      <div className="flex flex-1 flex-col gap-1 text-sm sm:text-base">
        <h3 className="font-semibold leading-tight">{title}</h3>
        {description ? <div className="text-sm leading-relaxed">{description}</div> : null}
        {action ? <div className="mt-3 flex flex-wrap gap-2">{action}</div> : null}
      </div>
    </section>
  )
}

export { Banner }
