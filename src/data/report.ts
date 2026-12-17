import type { DemandPeriod, Funnel, FunnelKind, Month, StaffingParameters } from '../types/report.ts'

const operatingDaysPerWeek = 7

export const reportData = {
  company: 'NovaSkill',
  year: 2026,
  sources: ['CRM', 'Телефония', 'Платформа курса'],
  periods: {
    jun: { label: 'Июнь', warmContacts: 92, hotLeads: 9 },
    jul: { label: 'Июль', warmContacts: 127, hotLeads: 14 },
    aug: { label: 'Август', warmContacts: 176, hotLeads: 18 },
  } satisfies Record<Month, DemandPeriod>,
  launch: {
    averageContacts: 420,
    maxContacts: 690,
    maxHotLeads: 86,
    peakDays: 2,
  },
  timing: {
    eveningShare: 64,
    eveningStart: '18:30',
    eveningEnd: '22:30',
    operatingDays: operatingDaysPerWeek,
  },
  outsourcing: {
    staff: 12,
    averageOnShift: 9.2,
    dailyCallAttemptsPerManager: 96,
    dailyMessagesPerManager: 118,
    dailyPhoneMinutesPerManager: 128,
    recordedHoursPerManager: 6.2,
  },
  response: {
    medianFirstContactMinutes: 520,
    within15MinutesPercent: 6,
    within3WorkingHoursPercent: 34,
    automationFirstPercent: 65,
  },
  funnels: {
    warm: { input: 100, dialogue: 64, orderOrPayment: 18, fullyPaid14d: 7 },
    hot: { input: 100, dialogue: 82, orderOrPayment: 61, fullyPaid14d: 43 },
  } satisfies Record<FunnelKind, Funnel>,
  staffing: {
    requiredHoursPerDay: 48,
    usefulHoursPerShift: 7,
    operatingDaysPerWeek,
    shiftsPerEmployeeFiveTwo: 5,
    shiftsPerEmployeeSixDays: 6,
    // Сценарное допущение для старта команды при графике 5/2.
    extraStaffShareMin: 0.2,
    extraStaffShareMax: 0.3,
  } satisfies StaffingParameters,
  shiftRange: { min: 3, max: 15, step: 1 },
} as const
