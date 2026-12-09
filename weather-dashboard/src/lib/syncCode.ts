// Crockford base32: no I, L, O or U, so codes survive being read aloud or retyped.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const VALID = /^[0-9A-HJKMNP-TV-Z]{8}$/

/** A random sync code like "K7QM-3XRD" (40 bits). */
export function generateSyncCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  const chars = Array.from(bytes, (b) => ALPHABET[b & 31]) // 256 is a multiple of 32: no bias
  return `${chars.slice(0, 4).join('')}-${chars.slice(4).join('')}`
}

/** Canonical "XXXX-XXXX" form of what a person typed, or null if it can't be a code. */
export function normalizeSyncCode(input: string): string | null {
  const compact = input
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1')
  if (!VALID.test(compact)) return null
  return `${compact.slice(0, 4)}-${compact.slice(4)}`
}
