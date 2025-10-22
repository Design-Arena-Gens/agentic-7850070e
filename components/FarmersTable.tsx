"use client"
import { useEffect, useMemo, useState } from 'react'
import { Farmer } from '../lib/types'
import { createFarmer, deleteFarmer, getAllFarmers, updateFarmer } from '../lib/store'

export default function FarmersTable() {
  const [farmers, setFarmers] = useState<Farmer[]>([])
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Farmer | null>(null)

  const filtered = useMemo(() => farmers.filter(f => f.name.toLowerCase().includes(query.toLowerCase())), [farmers, query])

  useEffect(() => { setFarmers(getAllFarmers()) }, [])

  function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = {
      name: String(form.get('name')||'').trim(),
      phone: String(form.get('phone')||'').trim() || undefined,
      address: String(form.get('address')||'').trim() || undefined,
      ratePerLiter: Number(form.get('ratePerLiter')||0),
      active: Boolean(form.get('active')),
    }
    if (editing) {
      updateFarmer(editing.id, data as any)
    } else {
      createFarmer(data as any)
    }
    setFarmers(getAllFarmers())
    setModalOpen(false)
    setEditing(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search farmers..." className="w-full rounded border p-2" />
        <button onClick={()=>{setEditing(null); setModalOpen(true)}} className="rounded bg-blue-600 px-3 py-2 text-white">Add</button>
      </div>
      <div className="overflow-x-auto rounded border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-2">Name</th>
              <th className="p-2">Phone</th>
              <th className="p-2">Rate/L</th>
              <th className="p-2">Status</th>
              <th className="p-2 w-32">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(f => (
              <tr key={f.id} className="border-t">
                <td className="p-2">{f.name}</td>
                <td className="p-2">{f.phone||'-'}</td>
                <td className="p-2">{f.ratePerLiter}</td>
                <td className="p-2">{f.active ? 'Active' : 'Inactive'}</td>
                <td className="p-2 flex gap-2">
                  <button onClick={()=>{setEditing(f); setModalOpen(true)}} className="rounded bg-gray-200 px-2 py-1">Edit</button>
                  <button onClick={()=>{ if(confirm('Delete farmer and related data?')) { deleteFarmer(f.id); setFarmers(getAllFarmers()) } }} className="rounded bg-red-600 px-2 py-1 text-white">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-center text-gray-500">No farmers</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <form onSubmit={onSave} className="w-full max-w-md rounded bg-white p-4 shadow">
            <h3 className="text-lg font-semibold mb-3">{editing ? 'Edit Farmer' : 'Add Farmer'}</h3>
            <div className="space-y-3">
              <input name="name" defaultValue={editing?.name} required placeholder="Name" className="w-full rounded border p-2" />
              <input name="phone" defaultValue={editing?.phone} placeholder="Phone" className="w-full rounded border p-2" />
              <input name="address" defaultValue={editing?.address} placeholder="Address" className="w-full rounded border p-2" />
              <input name="ratePerLiter" type="number" step="0.01" defaultValue={editing?.ratePerLiter ?? 0} required placeholder="Rate per liter" className="w-full rounded border p-2" />
              <label className="flex items-center gap-2 text-sm"><input name="active" type="checkbox" defaultChecked={editing?.active ?? true} /> Active</label>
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
