"use client"
import { useEffect, useMemo, useState } from 'react'
import { Payment, Farmer } from '../lib/types'
import { createPayment, deletePayment, getAllPayments, getAllFarmers, updatePayment } from '../lib/store'

export default function PaymentsTable() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [farmers, setFarmers] = useState<Farmer[]>([])
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Payment | null>(null)

  useEffect(() => { setPayments(getAllPayments()); setFarmers(getAllFarmers()) }, [])

  const farmerById = useMemo(() => Object.fromEntries(farmers.map(f => [f.id, f])), [farmers])
  const filtered = useMemo(() => payments.filter(p => {
    const f = farmerById[p.farmerId]
    return !query || f?.name.toLowerCase().includes(query.toLowerCase())
  }), [payments, query, farmerById])

  function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = {
      farmerId: String(form.get('farmerId')),
      date: String(form.get('date')),
      amount: Number(form.get('amount')),
      mode: String(form.get('mode')) as any,
      notes: String(form.get('notes')||'') || undefined,
    }
    if (editing) updatePayment(editing.id, data as any)
    else createPayment(data as any)
    setPayments(getAllPayments())
    setModalOpen(false)
    setEditing(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by farmer..." className="w-full rounded border p-2" />
        <button onClick={()=>{setEditing(null); setModalOpen(true)}} className="rounded bg-blue-600 px-3 py-2 text-white">Add</button>
      </div>
      <div className="overflow-x-auto rounded border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-2">Date</th>
              <th className="p-2">Farmer</th>
              <th className="p-2">Amount</th>
              <th className="p-2">Mode</th>
              <th className="p-2 w-32">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="border-t">
                <td className="p-2">{p.date.slice(0,10)}</td>
                <td className="p-2">{farmerById[p.farmerId]?.name||'Unknown'}</td>
                <td className="p-2">{p.amount.toFixed(2)}</td>
                <td className="p-2 uppercase">{p.mode}</td>
                <td className="p-2 flex gap-2">
                  <button onClick={()=>{setEditing(p); setModalOpen(true)}} className="rounded bg-gray-200 px-2 py-1">Edit</button>
                  <button onClick={()=>{ if(confirm('Delete payment?')) { deletePayment(p.id); setPayments(getAllPayments()) } }} className="rounded bg-red-600 px-2 py-1 text-white">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-center text-gray-500">No payments</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <form onSubmit={onSave} className="w-full max-w-md rounded bg-white p-4 shadow">
            <h3 className="text-lg font-semibold mb-3">{editing ? 'Edit Payment' : 'Add Payment'}</h3>
            <div className="space-y-3">
              <select name="farmerId" defaultValue={editing?.farmerId} required className="w-full rounded border p-2">
                <option value="">Select farmer</option>
                {farmers.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
              <input name="date" type="datetime-local" defaultValue={editing?.date?.slice(0,16) || new Date().toISOString().slice(0,16)} required className="w-full rounded border p-2" />
              <input name="amount" type="number" step="0.01" defaultValue={editing?.amount ?? 0} required placeholder="Amount" className="w-full rounded border p-2" />
              <select name="mode" defaultValue={editing?.mode || 'cash'} className="w-full rounded border p-2">
                <option value="cash">Cash</option>
                <option value="bank">Bank</option>
                <option value="upi">UPI</option>
              </select>
              <textarea name="notes" defaultValue={editing?.notes} placeholder="Notes" className="w-full rounded border p-2" />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={()=>{setModalOpen(false); setEditing(null)}} className="rounded border px-3 py-2">Cancel</button>
              <button className="rounded bg-blue-600 px-3 py-2 text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
