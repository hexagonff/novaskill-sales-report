import { reportData } from '../../data/report.ts'
import { formatNumber, formatPercent } from '../../lib/format.ts'
import { Icon } from '../ui/Icon.tsx'

const { timing, launch, response, outsourcing, staffing } = reportData

export function OperationsSection() {
  return (
    <section className="report-width chapter" id="operations" aria-labelledby="operations-title">
      <div className="chapter-heading">
        <h2 id="operations-title">Обработка обращений</h2>
      </div>
      <div className="operations-grid">
        <article className="panel evening">
          <h3><Icon name="evening"/>Вечерний поток</h3>
          <p><strong>{formatPercent(timing.eveningShare)}</strong> контактов с {timing.eveningStart} до {timing.eveningEnd}</p>
          <div className="share" aria-hidden="true">
            <div style={{ width: formatPercent(timing.eveningShare) }} />
          </div>
          <div className="share-key">
            <span>Вечер</span><span>Остальное время · {formatPercent(100 - timing.eveningShare)}</span>
          </div>
          <dl className="schedule">
            <div><dt>Работа отдела</dt><dd>{timing.operatingDays} дней в неделю</dd></div>
            <div><dt>Пик запуска</dt><dd>{launch.peakDays} дня</dd></div>
          </dl>
        </article>
        <article className="panel response">
          <h3><Icon name="message"/>Первый ответ</h3>
          <dl>
            <div><dt>За 15 минут</dt><dd>{formatPercent(response.within15MinutesPercent)}</dd></div>
            <div><dt>За 3 рабочих часа</dt><dd>{formatPercent(response.within3WorkingHoursPercent)}</dd></div>
            <div><dt>Сообщения, на которые сначала отвечает только автоматика</dt>
              <dd>{formatPercent(response.automationFirstPercent)}</dd></div>
          </dl>
          <p>После автоответа менеджер подключается позже или не подключается вовсе.</p>
        </article>
        <article className="panel contractor">
          <h3><Icon name="team"/>Команда подрядчика</h3>
          <div className="contractor-groups">
            <div>
              <h4>Состав команды</h4>
              <dl>
                <div><dt>Менеджеров в штате</dt><dd>{outsourcing.staff}</dd></div>
                <div><dt>В среднем в смене</dt><dd>{formatNumber(outsourcing.averageOnShift)}</dd></div>
              </dl>
            </div>
            <div>
              <h4>На одного менеджера за день</h4>
              <dl>
                <div><dt>Попыток звонка</dt><dd>{outsourcing.dailyCallAttemptsPerManager}</dd></div>
                <div><dt>Сообщений</dt><dd>{outsourcing.dailyMessagesPerManager}</dd></div>
                <div><dt>На телефоне, включая гудки</dt><dd>{outsourcing.dailyPhoneMinutesPerManager} мин</dd></div>
                <div><dt>Зафиксировано активности</dt><dd>{formatNumber(outsourcing.recordedHoursPerManager)} ч</dd></div>
              </dl>
            </div>
          </div>
          <p>Для своей команды закладываем {staffing.usefulHoursPerShift} ч полезной работы за смену. Сравнивать их напрямую с часами активности подрядчика нельзя.</p>
        </article>
      </div>
    </section>
  )
}
