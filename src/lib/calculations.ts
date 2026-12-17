import { reportData } from '../data/report.ts'
import type { CapacityStatus, DemandPeriod, Month, StaffingParameters } from '../types/report.ts'

// Сравнение за весь период. Выбор месяца в интерфейсе на него не влияет.
export function calculateDemand(
  periods: Record<Month, DemandPeriod> = reportData.periods,
  launch: { averageContacts: number; maxContacts: number } = reportData.launch,
) {
  const { jun, aug } = periods
  const values = [jun.warmContacts, jun.hotLeads, aug.warmContacts, aug.hotLeads,
    launch.averageContacts, launch.maxContacts]
  if (!values.every(isPositive)) {
    throw new RangeError('Для сравнения потока нужны положительные значения')
  }

  return {
    warmGrowthPercent: ((aug.warmContacts - jun.warmContacts) / jun.warmContacts) * 100,
    hotGrowthPercent: ((aug.hotLeads - jun.hotLeads) / jun.hotLeads) * 100,
    contactsPerHotLead: aug.warmContacts / aug.hotLeads,
    averageLaunchRatio: launch.averageContacts / aug.warmContacts,
    peakLaunchRatio: launch.maxContacts / aug.warmContacts,
  }
}

function isPositive(value: number) {
  return Number.isFinite(value) && value > 0
}

function isWeekLength(days: number) {
  return Number.isInteger(days) && days >= 1 && days <= 7
}

// Без заданного сценария выбирается минимальная целая смена.
export function calculateStaffing(
  managersOnShift?: number,
  model: StaffingParameters = reportData.staffing,
) {
  const {
    requiredHoursPerDay, usefulHoursPerShift, operatingDaysPerWeek,
    shiftsPerEmployeeFiveTwo, shiftsPerEmployeeSixDays,
  } = model

  if (!isPositive(requiredHoursPerDay) || !isPositive(usefulHoursPerShift)) {
    throw new RangeError('Часы нагрузки и длительность смены должны быть положительными')
  }
  if (![operatingDaysPerWeek, shiftsPerEmployeeFiveTwo, shiftsPerEmployeeSixDays].every(isWeekLength)) {
    throw new RangeError('Количество рабочих дней в неделю должно быть целым от 1 до 7')
  }

  const requiredManagers = requiredHoursPerDay / usefulHoursPerShift
  const minManagers = Math.ceil(requiredManagers)
  const n = managersOnShift === undefined ? minManagers : managersOnShift
  if (!Number.isSafeInteger(n) || n < 1) {
    throw new RangeError('В смене должно быть целое положительное число менеджеров')
  }

  const dailyCapacity = n * usefulHoursPerShift
  const weeklyShifts = n * operatingDaysPerWeek
  // Минимальная смена считается балансом даже при небольшом остатке часов.
  const status: CapacityStatus = n < minManagers ? 'deficit' : n === minManagers ? 'balance' : 'reserve'

  return {
    managersOnShift: n,
    requiredManagers,
    minManagers,
    dailyCapacity,
    workloadPerManager: requiredHoursPerDay / n,
    utilization: (requiredHoursPerDay / dailyCapacity) * 100,
    capacityBalance: dailyCapacity - requiredHoursPerDay,
    weeklyShifts,
    staffFiveTwo: Math.ceil(weeklyShifts / shiftsPerEmployeeFiveTwo),
    staffSixDays: Math.ceil(weeklyShifts / shiftsPerEmployeeSixDays),
    status,
  }
}

// Постоянная рекомендация строится по минимальной смене, независимо от слайдера.
export function calculateStaffingPlan(model: StaffingParameters = reportData.staffing) {
  const { extraStaffShareMin, extraStaffShareMax, shiftsPerEmployeeFiveTwo } = model
  if (
    !Number.isFinite(extraStaffShareMin) || !Number.isFinite(extraStaffShareMax)
    || extraStaffShareMin < 0 || extraStaffShareMax < extraStaffShareMin
  ) {
    throw new RangeError('Некорректный диапазон резерва штата')
  }

  const base = calculateStaffing(undefined, model)
  const recommendedMin = base.staffFiveTwo + Math.ceil(base.staffFiveTwo * extraStaffShareMin)
  const recommendedMax = base.staffFiveTwo + Math.ceil(base.staffFiveTwo * extraStaffShareMax)
  return {
    base,
    recommendedMin,
    recommendedMax,
    extraShiftsMin: recommendedMin * shiftsPerEmployeeFiveTwo - base.weeklyShifts,
    extraShiftsMax: recommendedMax * shiftsPerEmployeeFiveTwo - base.weeklyShifts,
  }
}
