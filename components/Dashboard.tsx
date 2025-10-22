"use client"
import { useEffect, useMemo, useState } from 'react'
import { getAllCollections, getAllFarmers, getAllPayments } from '../lib/store'

export default function Dashboard() {
  const [ready, setReady] = useState(false)
  const [farmersCount, setFarmersCount] = useState(0)
  const [todayLiters, setTodayLiters] = useState(0)
  const [outstanding, setOutstanding] = useState(0)

  useEffect(() => {
    setReady(true)
    const farmers = getAllFarmers()
    const colls = getAllCollections()
    const pays = getAllPayments()
    setFarmersCount(farmers.length)
    const today = new Date().toISOString().slice(0,10)
    setTodayLiters(colls.filter(c => c.date.startsWith(today)).reduce((a,b)=>a + b.liters,0))
    const paidByFarmer: Record<string, number> = {}
    for (const p of pays) paidByFarmer[p.farmerId] = (paidByFarmer[p.farmerId]||0) + p.amount
    const earnedByFarmer: Record<string, number> = {}
    for (const c of colls) earnedByFarmer[c.farmerId] = (earnedByFarmer[c.farmerId]||0) + c.liters * c.rate
    const totalOutstanding = Object.keys(earnedByFarmer).reduce((sum, id) => {
      const due = earnedByFarmer[id] - (paidByFarmer[id]||0)
      return sum + Math.max(0, due)
    }, 0)
    setOutstanding(Number(totalOutstanding.toFixed(2)))
  }, [])

  const cards = useMemo(() => ([
    { label: 'Farmers', value: farmersCount },
    { label: 'Today\'s Milk (L)', value: todayLiters },
    { label: 'Outstanding ($)', value: outstanding },
  ]), [farmersCount, todayLiters, outstanding])

  if (!ready) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map(c => (
        <div key={c.label} className="rounded-lg border bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-500">{c.label}</div>
          <div className="mt-2 text-2xl font-semibold">{c.value}</div>
        </div>
      ))}
    </div>
  )
}
