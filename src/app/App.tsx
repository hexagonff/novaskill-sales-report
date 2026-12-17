import { useEffect, useRef, useState } from 'react'
import { reportData } from '../data/report.ts'
import { Icon } from '../components/ui/Icon.tsx'
import { OverviewSection } from '../components/sections/OverviewSection.tsx'
import { DemandSection } from '../components/sections/DemandSection.tsx'
import { OperationsSection } from '../components/sections/OperationsSection.tsx'
import { FunnelSection } from '../components/sections/FunnelSection.tsx'
import { StaffingSection } from '../components/sections/StaffingSection.tsx'
import { RecommendationSection } from '../components/sections/RecommendationSection.tsx'

const sections = [
  { id: 'overview', name: 'Обзор' },
  { id: 'demand', name: 'Динамика спроса' },
  { id: 'operations', name: 'Обработка' },
  { id: 'funnel', name: 'Воронка' },
  { id: 'staffing', name: 'Команда' },
  { id: 'recommendation', name: 'План перехода' },
]

function ReportHeader() {
  const [active, setActive] = useState('overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id)!)
    function trackSection() {
      const nearEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      // В конце отчёта сразу несколько заголовков могут помещаться на экране.
      const anchor = targets.find(target => '#' + target.id === window.location.hash)
      const current = nearEnd && window.scrollY > 0
        ? (anchor && anchor.getBoundingClientRect().top >= 65 ? anchor : targets.at(-1))
        : targets.filter(target => target.getBoundingClientRect().top <= 130).at(-1)
      setActive(current?.id ?? 'overview')
    }
    trackSection()
    window.addEventListener('scroll', trackSection, { passive: true })
    window.addEventListener('resize', trackSection)
    window.addEventListener('hashchange', trackSection)
    return () => {
      window.removeEventListener('scroll', trackSection)
      window.removeEventListener('resize', trackSection)
      window.removeEventListener('hashchange', trackSection)
    }
  }, [])

  return (
    <header className="masthead">
      <div className="report-width header-inner">
        <a className="wordmark" href="#overview" aria-label="NovaSkill, начало отчёта" translate="no">
          <img width="35" height="32" src="/novaskill.svg" alt="" />
          {reportData.company}
        </a>
        <nav aria-label="Разделы отчёта"
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
          }}
          onKeyDown={event => {
            if (event.key === 'Escape' && menuOpen) {
              setMenuOpen(false)
              menuButton.current?.focus()
            }
          }}>
          <button type="button" ref={menuButton} aria-controls="sections" aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}>
            <span>{sections.find(section => section.id === active)?.name}</span>
            Все разделы <Icon name="chevron" size={16} />
          </button>
          <div id="sections">
            {sections.map(({ id, name }) => (
              <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}
                onClick={() => setMenuOpen(false)}>
                {name}
              </a>
            ))}
          </div>
        </nav>
        <div className="report-period">
          <Icon name="calendar" size={18} />
          {reportData.periods.jun.label} — {reportData.periods.aug.label.toLowerCase()} {reportData.year}
        </div>
      </div>
    </header>
  )
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#report">К содержанию отчёта</a>
      <ReportHeader />
      <main id="report" tabIndex={-1}>
        <OverviewSection />
        <DemandSection />
        <OperationsSection />
        <FunnelSection />
        <StaffingSection />
        <RecommendationSection />
      </main>
      <footer className="report-width">
        <span>Условные данные NovaSkill</span> {reportData.sources.join(' · ')}
      </footer>
    </>
  )
}
