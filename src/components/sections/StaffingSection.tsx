import { useRef, useState } from 'react'
import { reportData } from '../../data/report.ts'
import { calculateStaffing, calculateStaffingPlan } from '../../lib/calculations.ts'
import { formatNumber, formatPercent } from '../../lib/format.ts'
import type { CapacityStatus } from '../../types/report.ts'
import { Icon } from '../ui/Icon.tsx'

const { staffing, shiftRange } = reportData
const { base, recommendedMin, recommendedMax } = calculateStaffingPlan()
const statusLabel = {
  deficit: 'Дефицит',
  balance: 'Баланс',
  reserve: 'Резерв',
} satisfies Record<CapacityStatus, string>

function ShiftScenario() {
  const { min, max, step } = shiftRange
  const [managers, setManagers] = useState(base.minManagers)
  const slider = useRef<HTMLInputElement>(null)
  const scenario = calculateStaffing(managers)
  const progress = 100 * (managers - min) / (max - min)
  const balance = formatNumber(scenario.capacityBalance, { signed: true })
  const utilization = formatPercent(scenario.utilization, { fixed: true })

  function changeShift(next: number) {
    if (next === min || next === max) slider.current?.focus()
    setManagers(next)
  }

  return (
    <article className="panel scenario" aria-labelledby="shift-title">
      <div className="shift-heading">
        <h3 id="shift-title"><label htmlFor="shift">Менеджеров в смене</label></h3>
        <div className="stepper">
          <button type="button" aria-label="Убрать одного менеджера" disabled={managers <= min}
            onClick={() => changeShift(managers - step)}><Icon name="minus" size={18}/></button>
          <output htmlFor="shift">{managers}</output>
          <button type="button" aria-label="Добавить одного менеджера" disabled={managers >= max}
            onClick={() => changeShift(managers + step)}><Icon name="plus" size={18}/></button>
        </div>
      </div>
      <input ref={slider} type="range" id="shift" name="shift" autoComplete="off"
        min={min} max={max} step={step} value={managers}
        aria-describedby="shift-flow" onChange={event => setManagers(event.currentTarget.valueAsNumber)}
        style={{ backgroundSize: `${progress}% 6px, 100% 6px` }} />
      <div className="range-bounds">
        <span>{min}</span>
        <span>Минимум для баланса — {base.minManagers}</span>
        <span>{max}</span>
      </div>
      <div className={`shift-status ${scenario.status}`} role="status">
        <strong>{statusLabel[scenario.status]}</strong>
        <span>{scenario.capacityBalance < 0 ? 'Нехватка' : 'Запас'} за день</span>
        <b>{balance} ч</b>
      </div>
      <dl className="shift-metrics">
        <div><dt>На менеджера</dt><dd>{formatNumber(scenario.workloadPerManager, { fixed: true })} ч</dd></div>
        <div><dt>Мощность в день</dt><dd>{scenario.dailyCapacity} ч</dd></div>
        <div><dt>Загрузка</dt><dd>{utilization}</dd></div>
        <div><dt>Смен в неделю</dt><dd>{scenario.weeklyShifts}</dd></div>
        <div><dt>Штат при 6/1</dt><dd>{scenario.staffSixDays} чел.</dd></div>
        <div><dt>Штат при 5/2</dt><dd>{scenario.staffFiveTwo} чел.</dd></div>
      </dl>
    </article>
  )
}

function StaffingPlan() {
  const { requiredHoursPerDay, usefulHoursPerShift, operatingDaysPerWeek, shiftsPerEmployeeFiveTwo,
    extraStaffShareMin, extraStaffShareMax } = staffing

  return (
    <aside className="panel staff-plan" aria-labelledby="plan-title">
      <h3 id="plan-title"><Icon name="team" size={22} />Базовый план · {base.minManagers} в смене</h3>
      <p>{requiredHoursPerDay} ч в день ÷ {usefulHoursPerShift} ч на человека ≈ {formatNumber(base.requiredManagers, { digits: 2 })}.
        Округляем вверх до {base.minManagers} менеджеров. За {operatingDaysPerWeek} дней это {base.weeklyShifts} смен.</p>
      <p>При 5/2 делим {base.weeklyShifts} смен на {shiftsPerEmployeeFiveTwo}. Получаем {formatNumber(base.weeklyShifts / shiftsPerEmployeeFiveTwo)} и округляем до {base.staffFiveTwo} человек.</p>
      <dl>
        <div><dt>Штат при 6/1</dt><dd>{base.staffSixDays} чел.</dd></div>
        <div><dt>Штат при 5/2</dt><dd>{base.staffFiveTwo} чел.</dd></div>
      </dl>
      <div className="start-plan">
        <h4>На старте при 5/2 с резервом</h4>
        <strong>{recommendedMin}–{recommendedMax} человек</strong>
        <p>Допущение модели — резерв{' '}
          <span className="whitespace-nowrap">{formatNumber(extraStaffShareMin * 100)}–{formatPercent(extraStaffShareMax * 100)}</span>{' '}
          на отпуска, болезни и пики. При максимальной нагрузке его может не хватить.</p>
      </div>
    </aside>
  )
}

export function StaffingSection() {
  return (
    <section className="report-width chapter" id="staffing" aria-labelledby="staffing-title">
      <div className="chapter-heading">
        <div>
          <h2 id="staffing-title">Собственная команда</h2>
          <p id="shift-flow">Текущий поток: {staffing.requiredHoursPerDay} полезных часов в день</p>
        </div>
      </div>
      <div className="staffing-grid">
        <ShiftScenario />
        <StaffingPlan />
      </div>
    </section>
  )
}
