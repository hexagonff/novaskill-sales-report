import { reportData } from '../../data/report.ts'
import { calculateDemand, calculateStaffingPlan } from '../../lib/calculations.ts'
import { formatDuration, formatPercent } from '../../lib/format.ts'
import { Icon } from '../ui/Icon.tsx'

// Орнамент на обложке отчёта. Все численные ряды показаны отдельно в блоке спроса.
function CoverLines() {
  const lines = Array.from({ length: 41 }, (_, i) => i / 40)
  return (
    <svg aria-hidden="true" className="cover-lines" viewBox="0 0 800 260"
      fill="none" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ink">
          <stop stopColor="var(--blue)" stopOpacity="0" />
          <stop offset=".24" stopColor="var(--blue)" stopOpacity=".15" />
          <stop offset=".62" stopColor="var(--blue)" stopOpacity=".84" />
          <stop offset="1" stopColor="var(--blue)" stopOpacity=".54" />
        </linearGradient>
      </defs>
      <g stroke="url(#ink)" strokeWidth="1.15">
        {lines.map(t => (
          <path key={t} d={`M0 ${185 + 110*t}
            C135 ${184 + 20*t} 210 ${238 - 232*t} 365 ${122 + 30*t}
            S592 ${-44 + 342*t} 830 ${145 - 183*t}`}/>
        ))}
      </g>
    </svg>
  )
}

export function OverviewSection() {
  const { warmGrowthPercent } = calculateDemand()
  const { base, recommendedMin, recommendedMax } = calculateStaffingPlan()
  const { periods, response, staffing } = reportData

  return (
    <section id="overview" aria-labelledby="title">
      <CoverLines />
      <div className="report-width relative">
        <h1 id="title">Собственный отдел продаж</h1>
        <div className="verdict">
          <p><strong>Рекомендуем поэтапно перейти от подрядчика к своей команде</strong></p>
          <p>Для пробного запуска — <b>{recommendedMin}–{recommendedMax} человек</b> при графике 5/2 с учётом резерва.</p>
          <p>В пиковые дни оставьте часть заявок подрядчику.</p>
        </div>
        <dl className="panel overview-metrics">
          <div>
            <dt><span className="metric-icon blue"><Icon name="growth" size={23}/></span>Рост тёплых контактов</dt>
            <dd>{formatPercent(warmGrowthPercent, { signed: true })}</dd>
            <dd>С {periods.jun.warmContacts} до {periods.aug.warmContacts} контактов в день</dd>
          </div>
          <div>
            <dt><span className="metric-icon orange"><Icon name="time" size={23}/></span>До первого касания</dt>
            <dd>{formatDuration(response.medianFirstContactMinutes)}</dd>
            <dd>Медиана за весь период</dd>
          </div>
          <div>
            <dt><span className="metric-icon green"><Icon name="team" size={23}/></span>Минимум в смене</dt>
            <dd>{base.minManagers} <span>менеджеров</span></dd>
            <dd>При нагрузке {staffing.requiredHoursPerDay} ч в день</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
