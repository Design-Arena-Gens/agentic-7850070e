export type Farmer = {
  id: string
  name: string
  phone?: string
  address?: string
  ratePerLiter: number
  active: boolean
  createdAt: string
}

export type Collection = {
  id: string
  farmerId: string
  date: string // ISO date
  shift: 'morning' | 'evening'
  liters: number
  rate: number // snapshot rate at time of collection
  fat?: number
  snf?: number
  notes?: string
}

export type Payment = {
  id: string
  farmerId: string
  date: string
  amount: number
  mode: 'cash' | 'bank' | 'upi'
  notes?: string
}
