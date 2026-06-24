import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

export default function EmergencyAlerts() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function loadAlerts() {
    setLoading(true)

    const { data, error } = await supabase
      .from('reminders')
      .select('id, patient_response, created_at, handled, leads(name, phone)')
      .eq('type', 'staff_alert')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setAlerts(data)
      setError(null)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadAlerts()
  }, [])

  async function markHandled(id) {
    const { error } = await supabase.from('reminders').update({ handled: true }).eq('id', id)

    if (error) {
      setError(error.message)
      return
    }

    loadAlerts()
  }

  if (loading) {
    return <p className="p-6 text-muted">Loading alerts…</p>
  }

  if (error) {
    return <p className="p-6 text-urgent">Failed to load alerts: {error}</p>
  }

  return (
    <div className="p-6">
      <h1 className="mb-4 text-3xl font-semibold tracking-tight text-charcoal">Emergency Alerts</h1>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`rounded-lg border-l-4 border p-4 shadow-sm ${
              alert.handled
                ? 'border-l-muted/40 border-muted/20 bg-white opacity-60'
                : 'border-l-urgent border-urgent/20 bg-urgent/5'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-charcoal">
                  {alert.leads?.name ?? alert.leads?.phone}
                </p>
                <p className="mt-1 text-sm text-charcoal">{alert.patient_response}</p>
                <p className="mt-1 text-xs text-muted">
                  {new Date(alert.created_at).toLocaleString()}
                </p>
              </div>
              {!alert.handled && (
                <button
                  onClick={() => markHandled(alert.id)}
                  className="flex-shrink-0 rounded-md bg-urgent px-3 py-1.5 text-sm font-medium text-white hover:bg-urgent-dark"
                >
                  Mark handled
                </button>
              )}
            </div>
          </div>
        ))}

        {alerts.length === 0 && (
          <p className="text-sm text-muted">
            No emergency alerts — urgent patient responses will show up here.
          </p>
        )}
      </div>
    </div>
  )
}
