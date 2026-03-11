export type OrderStatus =
  | 'REQUESTED'
  | 'CONFIRMED'
  | 'RESCHEDULED'
  | 'REMINDER_SENT'
  | 'IN_PROGRESS'
  | 'PROCESSING'
  | 'DELIVERED'
  | 'CANCELLED'

export type TimePreference = 'morning' | 'afternoon' | 'flexible'

export type MediaType = 'VIDEO' | 'PHOTO'

export type ShotType = 'address_confirm' | 'wide_angle' | 'nadir' | 'section' | 'closeup'

export type RoofSection =
  | 'front'
  | 'back'
  | 'left'
  | 'right'
  | 'ridge'
  | 'gutter_front'
  | 'gutter_back'
  | 'gutter_left'
  | 'gutter_right'
  | 'chimney'
  | 'vent'
  | 'other'

export interface BookingFormData {
  // Step 1: Property
  address: string
  city: string
  state: string
  zip: string
  // Step 2: Schedule
  requestedDate: string
  timePreference: TimePreference
  // Step 3: Customer
  name: string
  email: string
  phone: string
  // Step 4: Waiver
  waiverAccepted: boolean
}

export interface WeatherForecastDay {
  date: string
  tempHigh: number
  tempLow: number
  windMax: number
  precipProb: number
  condition: string
  flyable: boolean
  warning?: string
}
