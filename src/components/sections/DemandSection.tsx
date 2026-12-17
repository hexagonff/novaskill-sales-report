import { useState } from 'react'
import {
  Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer,
  XAxis, YAxis, type DotItemDotProps,
} from 'recharts'
import { reportData } from '../../data/report.ts'
import { calculateDemand } from '../../lib/calculations.ts'
import { formatNumber, formatPercent } from '../../lib/format.ts'
import type { Month } from '../../types/report.ts'
import { Icon } from '../ui/Icon.tsx'

const { periods, launch } = reportData
const timeline = (Object.keys(periods) as Month[]).map(id => ({ id, ...periods[id] }))

function DemandChart({ selected }: { selected: Month }) {
  const marker = ({ cx, cy, index, dataKey }: DotItemDotProps) => {
    const month = timeline[index]
    if (!month) return null
    const active = selected === month.id
    const hot = dataKey === 'hotLeads'
    const color = hot ? 'var(--orange)' : 'var(--blue)'

    return (
      <g key={month.id} transform={`translate(${cx},${cy})`} className={active ? 'point chosen' : 'point'}>
        {active && <circle r="11" fill={color} fillOpacity=".15" />}
        <circle r={active ? 6 : 4.5} fill={active ? color : 'white'}
          stroke={active ? 'white' : color} strokeWidth={2.5} />
        <text textAnchor="middle" y={-15} fill={active ? (hot ? 'var(--amber)' : 'var(--primary)') : 'var(--text)'}>
          {hot ? month.hotLeads : month.warmContacts}
        </text>
      </g>
    )
  }
  return (
    <div className="plot" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={timeline} margin={{ top: 16, right: 3, bottom: 0, left: 0 }}
          accessibilityLayer={false}>
          <defs>
            <linearGradient id="warm-wash" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="var(--blue)" stopOpacity=".17" />
              <stop offset="1" stopColor="var(--blue)" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="4 4"/>
          <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0}
            padding={{ left: 30, right: 32 }} height={36}
            tick={({ x, y, payload }) => {
              const active = payload.value === periods[selected].label
              return (
                <text x={x} y={Number(y) + 22} textAnchor="middle" fontSize="13"
                  fontWeight={active ? 700 : 450} fill={active ? 'var(--primary)' : 'var(--muted)'}>
                  {payload.value}
                </text>
              )
            }}/>
          <YAxis axisLine={false} tickLine={false} tickMargin={8} width={42}
            tick={{ fill: 'var(--muted)', fontSize: 12 }} domain={[0, 200]} ticks={[0, 50, 100, 150, 200]}/>
          <ReferenceLine x={periods[selected].label} stroke="var(--blue)" strokeOpacity=".4"
            strokeDasharray="4 4" />
          <Area dataKey="warmContacts" type="monotone" stroke="var(--blue)" strokeWidth={3}
            fill="url(#warm-wash)" dot={marker} activeDot={false} isAnimationActive={false}/>
          <Line dataKey="hotLeads" type="monotone" stroke="var(--orange)" strokeWidth={3}
            dot={marker} activeDot={false} isAnimationActive={false}/>
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

function LaunchStats() {
  const { averageLaunchRatio, peakLaunchRatio } = calculateDemand()
  return (
    <aside className="panel launches" aria-labelledby="launch-title">
      <h3 id="launch-title"><Icon name="launch" size={21} />В дни запуска</h3>
      <dl>
        <div>
          <dt>Тёплых контактов в среднем за день</dt>
          <dd>{launch.averageContacts} <span>×{formatNumber(averageLaunchRatio)}</span></dd>
        </div>
        <div>
          <dt>Максимум тёплых контактов за день</dt>
          <dd>{launch.maxContacts} <span>×{formatNumber(peakLaunchRatio)}</span></dd>
        </div>
        <div>
          <dt>Максимум горячих заявок за день</dt>
          <dd>{launch.maxHotLeads}</dd>
        </div>
      </dl>
      <p>Сравнение с обычным днём августа</p>
    </aside>
  )
}

export function DemandSection() {
  const [selected, setSelected] = useState<Month>('aug')
  const current = periods[selected]
  const { hotGrowthPercent, contactsPerHotLead } = calculateDemand()
  return (
    <section className="report-width chapter" id="demand" aria-labelledby="demand-title">
      <div className="chapter-heading">
        <h2 id="demand-title">Динамика спроса</h2>
        <fieldset className="periods">
          <legend className="sr-only">Месяц для сравнения дневных показателей</legend>
          {timeline.map(({ id, label }) => (
            <label key={id}>
              <input type="radio" name="month" autoComplete="off" value={id} checked={selected === id}
                onChange={() => setSelected(id)} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className="demand-grid">
        <figure className="panel demand-figure">
          <figcaption className="series" aria-live="polite" aria-atomic="true">
            <span className="sr-only">{current.label}</span>
            <div>
              <span className="series-label"><i className="warm-dot" />Тёплые контакты</span>
              <strong className="daily-value">{current.warmContacts}</strong> в день
            </div>
            <div>
              <span className="series-label"><i className="hot-dot" />Горячие заявки</span>
              <strong className="daily-value">{current.hotLeads}</strong> в день
            </div>
          </figcaption>
          <DemandChart selected={selected}/>
          <div className="sr-only">
            <table>
              <caption>Средний дневной поток за три месяца</caption>
              <thead><tr><th>Месяц</th><th>Тёплые контакты</th><th>Горячие заявки</th></tr></thead>
              <tbody>{timeline.map(row => (
                <tr key={row.id}><th scope="row">{row.label}</th><td>{row.warmContacts}</td><td>{row.hotLeads}</td></tr>
              ))}</tbody>
            </table>
          </div>
          <div className="demand-note">
            <p>Горячие заявки с июня по август <b>{formatPercent(hotGrowthPercent, { signed: true })}</b></p>
            <p>В августе на одну горячую заявку приходилось <b>≈{formatNumber(contactsPerHotLead)}</b> тёплого контакта</p>
          </div>
        </figure>
        <LaunchStats />
      </div>
    </section>
  )
}
