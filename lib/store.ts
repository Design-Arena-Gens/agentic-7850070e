"use client"
import { Collection, Farmer, Payment } from './types'

const KEY = 'milk-app:v1'

export type DB = {
  farmers: Farmer[]
  collections: Collection[]
  payments: Payment[]
}

function load(): DB {
  if (typeof localStorage === 'undefined') return { farmers: [], collections: [], payments: [] }
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { farmers: [], collections: [], payments: [] }
    return JSON.parse(raw) as DB
  } catch {
    return { farmers: [], collections: [], payments: [] }
  }
}

function save(db: DB) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(KEY, JSON.stringify(db))
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

// Farmers
export function getAllFarmers(): Farmer[] { return load().farmers }
export function getFarmer(id: string): Farmer | undefined { return load().farmers.find(f => f.id === id) }
export function createFarmer(data: Omit<Farmer, 'id' | 'createdAt'>): Farmer {
  const db = load()
  const farmer: Farmer = { id: uid('far'), createdAt: new Date().toISOString(), ...data }
  db.farmers.push(farmer)
  save(db)
  return farmer
}
export function updateFarmer(id: string, changes: Partial<Farmer>): Farmer | undefined {
  const db = load()
  const idx = db.farmers.findIndex(f => f.id === id)
  if (idx === -1) return
  db.farmers[idx] = { ...db.farmers[idx], ...changes }
  save(db)
  return db.farmers[idx]
}
export function deleteFarmer(id: string) {
  const db = load()
  db.farmers = db.farmers.filter(f => f.id !== id)
  db.collections = db.collections.filter(c => c.farmerId !== id)
  db.payments = db.payments.filter(p => p.farmerId !== id)
  save(db)
}

// Collections
export function getAllCollections(): Collection[] { return load().collections }
export function getCollectionsByFarmer(farmerId: string): Collection[] { return load().collections.filter(c => c.farmerId === farmerId) }
export function createCollection(data: Omit<Collection, 'id'>): Collection {
  const db = load()
  const coll: Collection = { id: uid('col'), ...data }
  db.collections.push(coll)
  save(db)
  return coll
}
export function updateCollection(id: string, changes: Partial<Collection>): Collection | undefined {
  const db = load()
  const idx = db.collections.findIndex(c => c.id === id)
  if (idx === -1) return
  db.collections[idx] = { ...db.collections[idx], ...changes }
  save(db)
  return db.collections[idx]
}
export function deleteCollection(id: string) {
  const db = load()
  db.collections = db.collections.filter(c => c.id !== id)
  save(db)
}

// Payments
export function getAllPayments(): Payment[] { return load().payments }
export function getPaymentsByFarmer(farmerId: string): Payment[] { return load().payments.filter(p => p.farmerId === farmerId) }
export function createPayment(data: Omit<Payment, 'id'>): Payment {
  const db = load()
  const pay: Payment = { id: uid('pay'), ...data }
  db.payments.push(pay)
  save(db)
  return pay
}
export function updatePayment(id: string, changes: Partial<Payment>): Payment | undefined {
  const db = load()
  const idx = db.payments.findIndex(p => p.id === id)
  if (idx === -1) return
  db.payments[idx] = { ...db.payments[idx], ...changes }
  save(db)
  return db.payments[idx]
}
export function deletePayment(id: string) {
  const db = load()
  db.payments = db.payments.filter(p => p.id !== id)
  save(db)
}

export function computeFarmerBalance(farmerId: string) {
  const collections = getCollectionsByFarmer(farmerId)
  const payments = getPaymentsByFarmer(farmerId)
  const earned = collections.reduce((s, c) => s + c.liters * c.rate, 0)
  const paid = payments.reduce((s, p) => s + p.amount, 0)
  return { earned, paid, due: Number((earned - paid).toFixed(2)) }
}
