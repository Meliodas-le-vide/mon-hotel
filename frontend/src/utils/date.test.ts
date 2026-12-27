import { describe, expect, it } from 'vitest'

import { formatDateTimeFr, formatShortDayTimeFr } from './date'

describe('formatDateTimeFr', () => {
  it('formate un horodatage ISO 8601 en date et heure françaises', () => {
    expect(formatDateTimeFr('2026-12-26T12:00:00+00:00')).toMatch(/26 décembre 2026/)
  })

  it('renvoie un libellé explicite pour une date invalide', () => {
    expect(formatDateTimeFr('pas-une-date')).toBe('Date inconnue')
  })
})

describe('formatShortDayTimeFr', () => {
  it('formate un horodatage ISO 8601 en jour, mois et heure courts', () => {
    expect(formatShortDayTimeFr('2026-12-28T12:00:00+00:00')).toMatch(/^28\/12 \d{2}:\d{2}$/)
  })

  it('renvoie un libellé explicite pour une date invalide', () => {
    expect(formatShortDayTimeFr('pas-une-date')).toBe('Date inconnue')
  })
})
