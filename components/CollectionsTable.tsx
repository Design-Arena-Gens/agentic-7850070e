"use client"
import { useEffect, useMemo, useState } from 'react'
import { Collection, Farmer } from '../lib/types'
import { createCollection, deleteCollection, getAllCollections, getAllFarmers, updateCollection } from '../lib/store'

export default function CollectionsTable() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [farmers, setFarmers] = useState<Farmer[]>([])
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Collection | null>(null)

  useEffect(() => { setCollections(getAllCollections()); setFarmers(getAllFarmers()) }, [])

  const farmerById = useMemo(() => Object.fromEntries(farmers.map(f => [f.id, f])), [farmers])
  const filtered = useMemo(() => collections.filter(c => {
    const f = farmerById[c.farmerId]
    return !query || f?.name.toLowerCase().includes(query.toLowerCase())
  }), [collections, query, farmerById])

  function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const farmerId = String(form.get('farmerId'))
    const rate = Number(form.get('rate'))
    const data = {
      farmerId,
      date: String(form.get('date')),
      shift: String(form.get('shift')) as any,
      liters: Number(form.get('liters')),
      rate,
      fat: form.get('fat') ? Number(form.get('fat')) : undefined,
      snf: form.get('snf') ? Number(form.get('snf')) : undefined,
      notes: String(form.get('notes')||'') || undefined,
    }
    if (editing) updateCollection(editing.id, data as any)
    else createCollection(data as any)
    setCollections(getAllCollections())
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
              <th className="p-2">Shift</th>
              <th className="p-2">Liters</th>
              <th className="p-2">Rate</th>
              <th className="p-2">Amount</th>
              <th className="p-2 w-32">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="border-t">
                <td className="p-2">{c.date.slice(0,10)}</td>
                <td className="p-2">{farmerById[c.farmerId]?.name||'Unknown'}</td>
                <td className="p-2 capitalize">{c.shift}</td>
                <td className="p-2">{c.liters}</td>
                <td className="p-2">{c.rate}</td>
                <td className="p-2">{(c.liters * c.rate).toFixed(2)}</td>
                <td className="p-2 flex gap-2">
                  <button onClick={()=>{setEditing(c); setModalOpen(true)}} className="rounded bg-gray-200 px-2 py-1">Edit</button>
                  <button onClick={()=>{ if(confirm('Delete collection?')) { deleteCollection(c.id); setCollections(getAllCollections()) } }} className="rounded bg-red-600 px-2 py-1 text-white">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="p-4 text-center text-gray-500">No collections</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <form onSubmit={onSave} className="w-full max-w-md rounded bg-white p-4 shadow">
            <h3 className="text-lg font-semibold mb-3">{editing ? 'Edit Collection' : 'Add Collection'}</h3>
            <div className="space-y-3">
              <select name="farmerId" defaultValue={editing?.farmerId} required className="w-full rounded border p-2">
                <option value="">Select farmer</option>
                {farmers.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
              <input name="date" type="datetime-local" defaultValue={editing?.date?.slice(0,16) || new Date().toISOString().slice(0,16)} required className="w-full rounded border p-2" />
              <select name="shift" defaultValue={editing?.shift || 'morning'} className="w-full rounded border p-2">
                <option value="morning">Morning</option>
                <option value="evening">Evening</option>
              </select>
              <input name="liters" type="number" step="0.01" defaultValue={editing?.liters ?? 0} required placeholder="Liters" className="w-full rounded border p-2" />
              <input name="rate" type="number" step="0.01" defaultValue={editing?.rate ?? 0} required placeholder="Rate" className="w-full rounded border p-2" />
              <div className="grid grid-cols-2 gap-2">
                <input name="fat" type="number" step="0.01" defaultValue={editing?.fat} placeholder="Fat %" className="w-full rounded border p-2" />
                <input name="snf" type="number" step="0.01" defaultValue={editing?.snf} placeholder="SNF %" className="w-full rounded border p-2" />
              </div>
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
