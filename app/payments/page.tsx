import PaymentsTable from '../../components/PaymentsTable'

export default function Page() {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Payments</h2>
      <PaymentsTable />
    </div>
  )
}
