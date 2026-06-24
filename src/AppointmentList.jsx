import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
]

export function StatusBadge({ status }) {
  if (!status) return <span className="text-muted">—</span>

  const style = STATUS_STYLES[status] ?? 'bg-gray-100 text-gray-800'

  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${style}`}>
      {status}
    </span>
  )
}

export default function AppointmentList() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')

  async function loadAppointments() {
    setLoading(true)

    let query = supabase
      .from('appointments')
      .select('id, date, time, status, leads(name, phone)')
      .order('date', { ascending: true })
      .order('time', { ascending: true })

    if (filter !== 'all') {
      query = query.eq('status', filter)
    }

    const { data, error } = await query

    if (error) {
      setError(error.message)
    } else {
      setAppointments(data)
      setError(null)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadAppointments()
  }, [filter])

  async function updateStatus(id, status) {
    const { error } = await supabase.from('appointments').update({ status }).eq('id', id)

    if (error) {
      setError(error.message)
      return
    }

    loadAppointments()
  }

  if (loading) {
    return <p className="p-6 text-muted">Loading appointments…</p>
  }

  if (error) {
    return <p className="p-6 text-urgent">Failed to load appointments: {error}</p>
  }

  return (
    <div className="p-6">
      <h1 className="mb-4 text-3xl font-semibold tracking-tight text-charcoal">Appointments</h1>

      <div className="mb-4 flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              filter === f.value
                ? 'bg-brand text-white'
                : 'bg-white text-muted hover:text-charcoal border border-muted/20'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-muted/20 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-muted/15">
          <thead className="bg-cream">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Time</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Patient</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Phone</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-muted/10 bg-white">
            {appointments.map((appointment) => (
              <tr key={appointment.id} className="hover:bg-cream">
                <td className="px-4 py-3 text-sm text-charcoal">
                  {new Date(`${appointment.date}T${appointment.time}`).toLocaleString([], {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </td>
                <td className="px-4 py-3 text-sm text-charcoal">{appointment.leads?.name}</td>
                <td className="px-4 py-3 text-sm text-muted">{appointment.leads?.phone}</td>
                <td className="px-4 py-3 text-sm">
                  <StatusBadge status={appointment.status} />
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateStatus(appointment.id, 'completed')}
                      className="rounded-md bg-brand/10 px-2 py-1 text-xs font-medium text-brand hover:bg-brand/20"
                    >
                      Mark done
                    </button>
                    <button
                      onClick={() => updateStatus(appointment.id, 'cancelled')}
                      className="rounded-md bg-urgent/10 px-2 py-1 text-xs font-medium text-urgent hover:bg-urgent/20"
                    >
                      Cancel
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {appointments.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-sm text-muted">
                  No appointments yet — they'll appear here once a patient books through WhatsApp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
