/**
 * Shared GreenDate domain types.
 * Phase 1 defines only the anonymous-identity vocabulary; chat, matching and
 * reveal types arrive with their phases (4-6) alongside the database schema.
 */

export const MASCOTS = [
  'panda',
  'owl',
  'cat',
  'fox',
  'rabbit',
  'koala',
  'penguin',
  'tiger',
] as const

export type MascotId = (typeof MASCOTS)[number]

export interface AnonymousIdentity {
  mascot: MascotId
  nickname: string
}
