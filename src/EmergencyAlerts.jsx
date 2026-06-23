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
    return <p className="p-6 text-gray-500">Loading alerts…</p>
  }

  if (error) {
    return <p className="p-6 text-red-600">Failed to load alerts: {error}</p>
  }

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-semibold text-gray-900">Emergency Alerts</h1>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`rounded-lg border p-4 ${
              alert.handled ? 'border-gray-200 bg-gray-50 opacity-60' : 'border-red-200 bg-red-50'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {alert.leads?.name ?? alert.leads?.phone}
                </p>
                <p className="mt-1 text-sm text-gray-700">{alert.patient_response}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {new Date(alert.created_at).toLocaleString()}
                </p>
              </div>
              {!alert.handled && (
                <button
                  onClick={() => markHandled(alert.id)}
                  className="flex-shrink-0 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
                >
                  Mark handled
                </button>
              )}
            </div>
          </div>
        ))}

        {alerts.length === 0 && <p className="text-sm text-gray-500">No emergency alerts.</p>}
      </div>
    </div>
  )
}
