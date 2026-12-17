import { useState } from 'react'
import { reportData } from '../../data/report.ts'
import { formatPercent } from '../../lib/format.ts'
import type { FunnelKind } from '../../types/report.ts'

const inputs = {
  warm: 'Тёплые контакты',
  hot: 'Горячие заявки',
} satisfies Record<FunnelKind, string>

export function FunnelSection() {
  const [kind, setKind] = useState<FunnelKind>('warm')
  const funnel = reportData.funnels[kind]
  const otherKind = kind === 'warm' ? 'hot' : 'warm'
  const other = reportData.funnels[otherKind]
  const stages = [
    { label: inputs[kind], count: funnel.input },
    { label: 'Начали диалог', count: funnel.dialogue },
    { label: 'Оформили заказ или внесли деньги', count: funnel.orderOrPayment },
    { label: 'Полностью оплатили за 14 дней', count: funnel.fullyPaid14d },
  ]

  return (
    <section className="report-width chapter" id="funnel" aria-labelledby="funnel-title">
      <div className="chapter-heading">
        <h2 id="funnel-title">Воронка продаж</h2>
        <fieldset className="periods funnel-selector">
          <legend className="sr-only">Тип входящего обращения</legend>
          {(Object.keys(inputs) as FunnelKind[]).map(id => (
            <label key={id}>
              <input type="radio" name="funnel" autoComplete="off" value={id} checked={kind === id}
                onChange={() => setKind(id)} />
              <span>{inputs[id]}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <figure className={`panel funnel-chart ${kind}`} aria-live="polite" aria-atomic="true">
        <dl>
          {stages.map(({ label, count }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <span className="funnel-track" aria-hidden="true">
                  <span style={{ transform: `scaleX(${count / funnel.input})` }} />
                </span>
                <span className="funnel-value">{count}</span>
              </dd>
            </div>
          ))}
        </dl>
        <figcaption>
          <strong>{formatPercent(100 * funnel.fullyPaid14d / funnel.input)}</strong>
          <span>Конверсия в полную оплату за 14 дней</span>
          <small>Для {otherKind === 'hot' ? 'горячих заявок' : 'тёплых контактов'} — {formatPercent(100 * other.fullyPaid14d / other.input)}</small>
        </figcaption>
      </figure>
    </section>
  )
}
