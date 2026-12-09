// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { generateSyncCode, normalizeSyncCode } from '../src/lib/syncCode'

describe('generateSyncCode', () => {
  it('produces XXXX-XXXX from the Crockford base32 alphabet', () => {
    for (let i = 0; i < 50; i++) {
      expect(generateSyncCode()).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/)
    }
  })

  it('does not repeat across many draws', () => {
    const codes = new Set(Array.from({ length: 500 }, generateSyncCode))
    expect(codes.size).toBe(500)
  })

  it('round-trips through normalizeSyncCode', () => {
    const code = generateSyncCode()
    expect(normalizeSyncCode(code)).toBe(code)
  })
})

describe('normalizeSyncCode', () => {
  it('accepts lowercase with a space instead of a dash', () => {
    expect(normalizeSyncCode('k7qm 3xrd')).toBe('K7QM-3XRD')
  })

  it('accepts a code with no separator and surrounding whitespace', () => {
    expect(normalizeSyncCode('  K7QM3XRD ')).toBe('K7QM-3XRD')
  })

  it('reads the look-alike letters O, I and L as 0, 1 and 1', () => {
    expect(normalizeSyncCode('OILO-1234')).toBe('0110-1234')
  })

  it.each(['K7QM3XR', 'K7QM-3XRD9', 'K7QM-3XR!', 'UUUU-UUUU', ''])('rejects %j', (input) => {
    expect(normalizeSyncCode(input)).toBeNull()
  })
})
