import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reportData } from '../src/data/report.ts'
import { calculateStaffing, calculateStaffingPlan } from '../src/lib/calculations.ts'

const model = reportData.staffing

// Эталоны §3.4, дополненные расчётом для шестидневного графика.
const scenarios = [
  // n, ч/чел., загрузка %, баланс ч, штат 5/2, штат 6/1, мощность ч, статус
  [3, 16.0, 228.6, -27, 5, 4, 21, 'deficit'],
  [6, 8.0, 114.3, -6, 9, 7, 42, 'deficit'],
  [7, 6.9, 98.0, 1, 10, 9, 49, 'balance'],
  [8, 6.0, 85.7, 8, 12, 10, 56, 'reserve'],
  [15, 3.2, 45.7, 57, 21, 18, 105, 'reserve'],
] as const

for (const [n, hours, percent, balance, five, six, capacity, status] of scenarios) {
  test(`Сценарий §3.4 при числе менеджеров в смене ${n}`, () => {
    const result = calculateStaffing(n)
    assert.equal(result.managersOnShift, n)
    assert.equal(result.dailyCapacity, capacity)
    assert.equal(result.weeklyShifts, n * 7)
    assert.equal(Number(result.workloadPerManager.toFixed(1)), hours)
    assert.equal(Number(result.utilization.toFixed(1)), percent)
    assert.equal(result.capacityBalance, balance)
    assert.equal(result.staffFiveTwo, five)
    assert.equal(result.staffSixDays, six)
    assert.equal(result.status, status)
  })
}

test('Для базового штата сначала округляется ежедневная смена, затем недельная потребность', () => {
  const plan = calculateStaffingPlan()
  const { base } = plan
  assert.equal(base.requiredManagers, 48 / 7)
  assert.equal(base.minManagers, 7)
  assert.equal(base.managersOnShift, 7)
  assert.equal(base.weeklyShifts, 49)
  assert.equal(base.staffSixDays, 9)
  assert.equal(base.staffFiveTwo, 10)
  assert.deepEqual([plan.recommendedMin, plan.recommendedMax], [12, 13])
  assert.deepEqual([plan.extraShiftsMin, plan.extraShiftsMax], [11, 16])
})

test('Во всём диапазоне слайдера расчёты сохраняют точность до отображения', () => {
  for (let n = 3; n <= 15; n++) {
    const result = calculateStaffing(n)
    assert.equal(result.workloadPerManager, 48 / n)
    assert.ok(Math.abs(result.utilization - 4800 / (7 * n)) < 1e-10)
    assert.equal(result.minManagers, 7)
  }
})

test('При 50 часах нагрузки баланс смещается на восемь менеджеров', () => {
  const changed = { ...model, requiredHoursPerDay: 50 }
  assert.equal(calculateStaffing(7, changed).status, 'deficit')
  const { base } = calculateStaffingPlan(changed)
  assert.equal(base.managersOnShift, 8)
  assert.equal(base.status, 'balance')
  assert.equal(base.capacityBalance, 6)
  assert.equal(base.staffFiveTwo, 12)
})

test('Продолжительность смены и число рабочих дней влияют на разные показатели', () => {
  const changed = { ...model, usefulHoursPerShift: 8, operatingDaysPerWeek: 6 }
  const { base } = calculateStaffingPlan(changed)
  assert.equal(base.managersOnShift, 6)
  assert.equal(base.dailyCapacity, 48)
  assert.equal(base.weeklyShifts, 36)
  assert.equal(base.utilization, 100)
  assert.equal(base.capacityBalance, 0)
  assert.equal(base.staffFiveTwo, 8)
  assert.equal(base.staffSixDays, 6)
})

test('Резерв считается от базового штата, лишние смены от недельной потребности', () => {
  const plan = calculateStaffingPlan({ ...model, extraStaffShareMin: 0.1, extraStaffShareMax: 0.4 })
  assert.deepEqual([plan.recommendedMin, plan.recommendedMax], [11, 14])
  assert.deepEqual([plan.extraShiftsMin, plan.extraShiftsMax], [6, 21])
})

test('Расчёт допускает положительные безопасные целые за пределами слайдера', () => {
  assert.equal(calculateStaffing(1).dailyCapacity, 7)
  assert.equal(calculateStaffing(16).dailyCapacity, 112)
  for (const n of [0, -1, 6.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => calculateStaffing(n), RangeError)
  }
})

test('Некорректные часы и число рабочих дней отклоняются до вычисления штата', () => {
  for (const value of [0, -1, NaN, Infinity]) {
    assert.throws(() => calculateStaffing(7, { ...model, requiredHoursPerDay: value }), RangeError)
    assert.throws(() => calculateStaffing(7, { ...model, usefulHoursPerShift: value }), RangeError)
  }
  for (const days of [0, 1.5, 8, NaN, Infinity]) {
    assert.throws(() => calculateStaffing(7, { ...model, operatingDaysPerWeek: days }), RangeError)
    assert.throws(() => calculateStaffing(7, { ...model, shiftsPerEmployeeFiveTwo: days }), RangeError)
    assert.throws(() => calculateStaffing(7, { ...model, shiftsPerEmployeeSixDays: days }), RangeError)
  }
})

test('Нельзя задать отрицательный, перевёрнутый или бесконечный диапазон резерва', () => {
  for (const extraStaffShareMin of [-0.1, 0.5, NaN]) {
    assert.throws(() => calculateStaffingPlan({ ...model, extraStaffShareMin }), RangeError)
  }
  assert.throws(() => calculateStaffingPlan({ ...model, extraStaffShareMax: Infinity }), RangeError)
})
