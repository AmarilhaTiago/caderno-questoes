/** Data da prova da UFMS (17/01/2027), no fuso America/Campo_Grande (UTC-4, sem horário de verão). */
export const DATA_PROVA_UFMS = new Date('2027-01-17T00:00:00-04:00')

const UM_DIA_MS = 24 * 60 * 60 * 1000

export function diasAteAProva(hoje: Date, prova: Date = DATA_PROVA_UFMS): number {
  return Math.max(0, Math.ceil((prova.getTime() - hoje.getTime()) / UM_DIA_MS))
}

export const FUSO_UFMS = 'America/Campo_Grande'

const formatoHora = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: FUSO_UFMS,
})

/** Hora no formato HH:MM, no fuso de Campo Grande. */
export function formatarHora(data: string | Date): string {
  return formatoHora.format(typeof data === 'string' ? new Date(data) : data)
}
