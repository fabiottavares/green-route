import logoUrl from '@/assets/brand/rotaverde-logo.svg'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  /** Exibe o texto "RotaVerde" ao lado do pin. */
  withWordmark?: boolean
}

/** Logo RotaVerde. O SVG é o mesmo arquivo usado como favicon (fonte única). */
export function Logo({ className, withWordmark = true }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <img
        src={logoUrl}
        alt={withWordmark ? '' : 'RotaVerde'}
        className="h-[1.6em] w-auto"
        draggable={false}
      />
      {withWordmark && <Wordmark />}
    </span>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-heading font-extrabold tracking-tight', className)}>
      Rota<span className="text-brand-accent">Verde</span>
    </span>
  )
}
