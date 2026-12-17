import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reportData } from '../src/data/report.ts'
import { calculateDemand, calculateStaffing, calculateStaffingPlan } from '../src/lib/calculations.ts'
import { formatDuration, formatNumber, formatPercent } from '../src/lib/format.ts'

test('Дневной поток, пики и две независимые воронки совпадают с заданием', () => {
  const { periods, launch, funnels } = reportData
  assert.deepEqual(
    Object.values(periods).map(p => [p.label, p.warmContacts, p.hotLeads]),
    [['Июнь', 92, 9], ['Июль', 127, 14], ['Август', 176, 18]],
  )
  assert.deepEqual(launch, { averageContacts: 420, maxContacts: 690, maxHotLeads: 86, peakDays: 2 })
  assert.deepEqual(funnels.warm, { input: 100, dialogue: 64, orderOrPayment: 18, fullyPaid14d: 7 })
  assert.deepEqual(funnels.hot, { input: 100, dialogue: 82, orderOrPayment: 61, fullyPaid14d: 43 })
})

test('Рост и соотношения за июнь–август сохраняют точность до вывода', () => {
  const demand = calculateDemand()
  assert.ok(Math.abs(demand.warmGrowthPercent - 91.30434782608695) < 1e-10)
  assert.equal(demand.hotGrowthPercent, 100)
  assert.equal(demand.contactsPerHotLead, 176 / 18)
  assert.equal(demand.averageLaunchRatio, 420 / 176)
  assert.equal(demand.peakLaunchRatio, 690 / 176)
  assert.equal(formatPercent(demand.warmGrowthPercent, { signed: true }), '+91,3%')
  assert.equal(formatPercent(demand.hotGrowthPercent, { signed: true }), '+100%')
  assert.equal(formatNumber(demand.contactsPerHotLead), '9,8')
  assert.equal(formatNumber(demand.averageLaunchRatio), '2,4')
  assert.equal(formatNumber(demand.peakLaunchRatio), '3,9')
})

test('Пересчёт спроса использует переданные данные и отклоняет нулевую базу', () => {
  const { periods } = reportData
  const jun = { ...periods.jun, warmContacts: 200 }
  assert.equal(calculateDemand({ ...periods, jun }).warmGrowthPercent, -12)
  for (const hotLeads of [0, -1, NaN, Infinity]) {
    const aug = { ...periods.aug, hotLeads }
    assert.throws(() => calculateDemand({ ...periods, aug }), RangeError)
  }
})

test('Активность подрядчика и его численность отделены от модели собственного штата', () => {
  const { outsourcing, staffing, timing, response } = reportData
  assert.deepEqual(outsourcing, {
    staff: 12, averageOnShift: 9.2, dailyCallAttemptsPerManager: 96, dailyMessagesPerManager: 118,
    dailyPhoneMinutesPerManager: 128, recordedHoursPerManager: 6.2,
  })
  assert.deepEqual(timing, {
    eveningShare: 64, eveningStart: '18:30', eveningEnd: '22:30', operatingDays: 7,
  })
  assert.deepEqual(response, {
    medianFirstContactMinutes: 520, within15MinutesPercent: 6,
    within3WorkingHoursPercent: 34, automationFirstPercent: 65,
  })
  assert.equal(staffing.usefulHoursPerShift, 7)
  assert.equal(staffing.requiredHoursPerDay, 48)
  assert.deepEqual([staffing.extraStaffShareMin, staffing.extraStaffShareMax], [0.2, 0.3])
  assert.deepEqual(reportData.shiftRange, { min: 3, max: 15, step: 1 })
})

test('Числа, знаки, проценты и время выводятся по-русски', () => {
  const { base } = calculateStaffingPlan()
  assert.equal(formatNumber(base.requiredManagers, { digits: 2 }), '6,86')
  assert.equal(formatNumber(base.workloadPerManager), '6,9')
  assert.equal(formatPercent(base.utilization, { fixed: true }), '98,0%')
  assert.equal(formatPercent(calculateStaffing(3).utilization), '228,6%')
  assert.equal(formatNumber(base.capacityBalance, { signed: true }), '+1')
  assert.equal(formatNumber(calculateStaffing(6).capacityBalance, { signed: true }), '−6')
  assert.equal(formatNumber(-0.001), '0')
  assert.equal(formatNumber(NaN), '—')
  assert.equal(formatPercent(Infinity), '—')
  assert.equal(formatDuration(reportData.response.medianFirstContactMinutes), '8 ч 40 мин')
  assert.equal(formatDuration(60), '1 ч')
  assert.equal(formatDuration(15), '15 мин')
})
