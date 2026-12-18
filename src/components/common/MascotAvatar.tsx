import type { MascotId } from '../../types'
import { MASCOT_META } from '../../utils/identity'

export default function MascotAvatar({ mascot, size = 'md' }: { mascot: MascotId; size?: 'md' | 'lg' }) {
  const meta = MASCOT_META[mascot]
  return (
    <span
      role="img"
      aria-label={`${meta.label} mascot`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-deep ring-2 ring-brand-emerald/40 ${
        size === 'lg' ? 'h-24 w-24 text-5xl' : 'h-11 w-11 text-2xl'
      }`}
    >
      {meta.emoji}
    </span>
  )
}
