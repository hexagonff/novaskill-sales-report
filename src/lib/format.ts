type NumberOptions = {
  digits?: number
  fixed?: boolean
  signed?: boolean
}

export function formatNumber(value: number, { digits = 1, fixed = false, signed = false }: NumberOptions = {}) {
  if (!Number.isFinite(value)) return '—'
  const formatted = value.toLocaleString('ru-RU', {
    minimumFractionDigits: fixed ? digits : 0,
    maximumFractionDigits: digits,
    signDisplay: signed ? 'exceptZero' : 'auto',
  })
  return formatted.replace(/^-0(,0+)?$/, '0$1').replace('-', '−')
}

// Значение уже выражено в процентах, например 64 для доли вечерних обращений.
export function formatPercent(percent: number, options?: NumberOptions) {
  return Number.isFinite(percent) ? formatNumber(percent, options) + '%' : '—'
}

export function formatDuration(totalMinutes: number) {
  if (!Number.isSafeInteger(totalMinutes) || totalMinutes < 0) return '—'
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (!hours) return `${minutes} мин`
  return minutes ? `${hours} ч ${minutes} мин` : `${hours} ч`
}
