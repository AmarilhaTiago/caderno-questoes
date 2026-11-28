import { formatarHora } from './datas'

describe('formatarHora', () => {
  it('mostra HH:MM no fuso America/Campo_Grande (UTC-4)', () => {
    expect(formatarHora('2026-11-28T18:07:00+00:00')).toBe('14:07')
    expect(formatarHora('2026-11-29T02:30:00Z')).toBe('22:30')
  })
})
