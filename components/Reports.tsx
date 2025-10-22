"use client"
import { useEffect, useMemo, useState } from 'react'
import { Farmer } from '../lib/types'
import { computeFarmerBalance, getAllCollections, getAllFarmers, getAllPayments } from '../lib/store'

function toDateOnly(iso: string) { return iso.slice(0,10) }

export default function Reports() {
  const [farmers, setFarmers] = useState<Farmer[]>([])
  const [start, setStart] = useState<string>('')
  const [end, setEnd] = useState<string>('')
  const [farmerId, setFarmerId] = useState<string>('')

  useEffect(() => { setFarmers(getAllFarmers()) }, [])

  const collections = useMemo(() => {
    const all = getAllCollections()
    return all.filter(c => (!farmerId || c.farmerId === farmerId) && (!start || toDateOnly(c.date) >= start) && (!end || toDateOnly(c.date) <= end))
  }, [start, end, farmerId])

  const payments = useMemo(() => {
    const all = getAllPayments()
    return all.filter(p => (!farmerId || p.farmerId === farmerId) && (!start || toDateOnly(p.date) >= start) && (!end || toDateOnly(p.date) <= end))
  }, [start, end, farmerId])

  const totals = useMemo(() => {
    const liters = collections.reduce((s, c) => s + c.liters, 0)
    const value = collections.reduce((s, c) => s + c.liters * c.rate, 0)
    const paid = payments.reduce((s, p) => s + p.amount, 0)
    const due = Number((value - paid).toFixed(2))
    return { liters, value: Number(value.toFixed(2)), paid: Number(paid.toFixed(2)), due }
  }, [collections, payments])

  function exportCSV() {
    const rows = [
      ['Type','Date','Farmer','Liters','Rate','Amount','Notes'],
      ...collections.map(c => ['collection', toDateOnly(c.date), farmers.find(f=>f.id===c.farmerId)?.name||'', String(c.liters), String(c.rate), String((c.liters*c.rate).toFixed(2)), c.notes||'']),
      ...payments.map(p => ['payment', toDateOnly(p.date), farmers.find(f=>f.id===p.farmerId)?.name||'', '', '', String(p.amount), p.notes||''])
    ]
    const csv = rows.map(r => r.map(v => `"${String(v).replaceAll('"','""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'milk-report.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
        <input type="date" value={start} onChange={e=>setStart(e.target.value)} className="rounded border p-2" />
        <input type="date" value={end} onChange={e=>setEnd(e.target.value)} className="rounded border p-2" />
        <select value={farmerId} onChange={e=>setFarmerId(e.target.value)} className="rounded border p-2">
          <option value="">All farmers</option>
          {farmers.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <button onClick={exportCSV} className="rounded bg-blue-600 px-3 py-2 text-white">Export CSV</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard label="Total Liters" value={totals.liters} />
        <StatCard label="Total Value" value={`$${totals.value.toFixed(2)}`} />
        <StatCard label="Total Paid" value={`$${totals.paid.toFixed(2)}`} />
        <StatCard label="Due" value={`$${totals.due.toFixed(2)}`} />
      </div>

      {farmerId && (
        <div className="rounded border bg-white p-4">
          <h3 className="font-semibold mb-2">Farmer Balance</h3>
          <FarmerBalance farmerId={farmerId} />
        </div>
      )}

      <div className="rounded border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-2">Date</th>
              <th className="p-2">Farmer</th>
              <th className="p-2">Shift</th>
              <th className="p-2">Liters</th>
              <th className="p-2">Rate</th>
              <th className="p-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {collections.map(c => (
              <tr key={c.id} className="border-t">
                <td className="p-2">{toDateOnly(c.date)}</td>
                <td className="p-2">{farmers.find(f=>f.id===c.farmerId)?.name || ''}</td>
                <td className="p-2 capitalize">{c.shift}</td>
                <td className="p-2">{c.liters}</td>
                <td className="p-2">{c.rate}</td>
                <td className="p-2">{(c.liters*c.rate).toFixed(2)}</td>
              </tr>
            ))}
            {collections.length === 0 && <tr><td className="p-4 text-center text-gray-500" colSpan={6}>No collections</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="rounded border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-2">Date</th>
              <th className="p-2">Farmer</th>
              <th className="p-2">Amount</th>
              <th className="p-2">Mode</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.id} className="border-t">
                <td className="p-2">{toDateOnly(p.date)}</td>
                <td className="p-2">{farmers.find(f=>f.id===p.farmerId)?.name || ''}</td>
                <td className="p-2">{p.amount.toFixed(2)}</td>
                <td className="p-2 uppercase">{p.mode}</td>
              </tr>
            ))}
            {payments.length === 0 && <tr><td className="p-4 text-center text-gray-500" colSpan={4}>No payments</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string, value: string | number }) {
  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
    </div>
  )
}

function FarmerBalance({ farmerId }: { farmerId: string }) {
  const b = computeFarmerBalance(farmerId)
  return (
    <div className="flex gap-6 text-sm">
      <div><span className="text-gray-500">Earned:</span> ${'{'}b.earned.toFixed(2){'}'}</div>
      <div><span className="text-gray-500">Paid:</span> ${'{'}b.paid.toFixed(2){'}'}</div>
      <div><span className="text-gray-500">Due:</span> ${'{'}b.due.toFixed(2){'}'}</div>
    </div>
  )
}
