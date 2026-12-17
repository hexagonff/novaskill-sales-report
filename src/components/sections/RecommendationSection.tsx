import { useEffect, useRef, useState } from 'react'
import { reportData } from '../../data/report.ts'
import { calculateDemand, calculateStaffingPlan } from '../../lib/calculations.ts'
import { formatDuration, formatPercent } from '../../lib/format.ts'
import { Icon } from '../ui/Icon.tsx'

const { timing, response, launch } = reportData
const { warmGrowthPercent } = calculateDemand()
const { recommendedMin, recommendedMax } = calculateStaffingPlan()

export function RecommendationSection() {
  const [open, setOpen] = useState(false)
  const section = useRef<HTMLElement>(null)
  const steps = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open || !steps.current) return
    // У нижнего края страницы прокрутка доступна только после раскрытия.
    let active = true
    const transitions = steps.current.getAnimations()
    Promise.allSettled(transitions.map(animation => animation.finished)).then(() => {
      if (active) section.current?.scrollIntoView({ block: 'start' })
    })
    return () => { active = false }
  }, [open])

  return (
    <section ref={section} className="report-width chapter panel" id="recommendation" aria-labelledby="decision-title">
      <div className="decision-heading">
        <h2 id="decision-title">План перехода</h2>
        <button type="button" aria-expanded={open} aria-controls="decision-steps" onClick={() => setOpen(!open)}>
          {open ? 'Скрыть рекомендацию' : 'Показать рекомендацию'}
          <Icon name="chevron" size={18} />
        </button>
      </div>
      <div ref={steps} id="decision-steps" inert={!open}>
        <div className="decision-content">
          <p>Поток тёплых контактов вырос на {formatPercent(warmGrowthPercent)} с июня по август.
            Медиана времени до первого касания — {formatDuration(response.medianFirstContactMinutes)}.
            Пробный запуск покажет, сможет ли своя команда отвечать быстрее.</p>
          <ol>
            <li>
              <h3>Провести пробный запуск</h3>
              <p>Начать с команды из <span className="whitespace-nowrap">{recommendedMin}–{recommendedMax} человек</span> при графике 5/2.
                Распределять сопоставимые обращения между своей командой и подрядчиком.</p>
            </li>
            <li>
              <h3>Усилить вечерние смены</h3>
              <p>С {timing.eveningStart} до {timing.eveningEnd} поступает {formatPercent(timing.eveningShare)} обращений.
                На {launch.peakDays} пиковых дня запуска поставить дополнительные смены.
                Сохранить подрядчика в резерве на время пробного запуска.</p>
            </li>
            <li>
              <h3>Сравнить результаты</h3>
              <p>По каждой группе сверить медиану первого касания, долю ответов за 15 минут
                и конверсию в полную оплату за 14 дней. Сравнить фактическую нагрузку и затраты.</p>
            </li>
          </ol>
          <p><strong>Условие полного перехода.</strong> Отказаться от подрядчика, если команда отвечает быстрее,
            сохраняет конверсию, справляется с вечерами и пиками, а затраты оправданы.
            Для оценки пиков замерить время на заявку и повторные касания.</p>
        </div>
      </div>
    </section>
  )
}
