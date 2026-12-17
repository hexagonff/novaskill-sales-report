export type Month = 'jun' | 'jul' | 'aug'
export type FunnelKind = 'warm' | 'hot'
export type CapacityStatus = 'deficit' | 'balance' | 'reserve'

export interface DemandPeriod {
  label: string
  warmContacts: number
  hotLeads: number
}

export interface Funnel {
  input: number
  dialogue: number
  orderOrPayment: number
  fullyPaid14d: number
}

export interface StaffingParameters {
  requiredHoursPerDay: number
  usefulHoursPerShift: number
  operatingDaysPerWeek: number
  shiftsPerEmployeeFiveTwo: number
  shiftsPerEmployeeSixDays: number
  extraStaffShareMin: number
  extraStaffShareMax: number
}
