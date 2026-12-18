import { MASCOTS, type AnonymousIdentity, type MascotId } from '../types'

export const MASCOT_META: Record<MascotId, { label: string; emoji: string; nicknames: string[] }> = {
  panda: { label: 'Panda', emoji: '🐼', nicknames: ['Silent Panda', 'Happy Panda', 'Midnight Panda', 'Gentle Panda'] },
  owl: { label: 'Owl', emoji: '🦉', nicknames: ['Emerald Owl', 'Wise Owl', 'Night Owl', 'Quiet Owl'] },
  cat: { label: 'Cat', emoji: '🐱', nicknames: ['Happy Cat', 'Curious Cat', 'Sleepy Cat', 'Campus Cat'] },
  fox: { label: 'Fox', emoji: '🦊', nicknames: ['Midnight Fox', 'Clever Fox', 'Swift Fox', 'Amber Fox'] },
  rabbit: { label: 'Rabbit', emoji: '🐰', nicknames: ['Moon Rabbit', 'Swift Rabbit', 'Soft Rabbit', 'Happy Rabbit'] },
  koala: { label: 'Koala', emoji: '🐨', nicknames: ['Calm Koala', 'Sleepy Koala', 'Gentle Koala', 'Leaf Koala'] },
  penguin: { label: 'Penguin', emoji: '🐧', nicknames: ['Chill Penguin', 'Happy Penguin', 'Polar Penguin', 'Waddle Penguin'] },
  tiger: { label: 'Tiger', emoji: '🐯', nicknames: ['Brave Tiger', 'Golden Tiger', 'Quiet Tiger', 'Campus Tiger'] },
}

/** Cryptographically secure random index (never Math.random for identity). */
function secureIndex(maxExclusive: number): number {
  const values = new Uint32Array(1)
  crypto.getRandomValues(values)
  return values[0] % maxExclusive
}

export function randomIdentity(): AnonymousIdentity {
  const mascot = MASCOTS[secureIndex(MASCOTS.length)]
  const nicknames = MASCOT_META[mascot].nicknames
  return { mascot, nickname: nicknames[secureIndex(nicknames.length)] }
}

export function isAnonymousIdentity(value: unknown): value is AnonymousIdentity {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.mascot === 'string' &&
    (MASCOTS as readonly string[]).includes(candidate.mascot) &&
    typeof candidate.nickname === 'string' &&
    candidate.nickname.length > 0 &&
    candidate.nickname.length <= 40
  )
}
