import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { StatusBadge as LeadStatusBadge } from './LeadList'
import { StatusBadge as AppointmentStatusBadge } from './AppointmentList'
import MessageThread from './MessageThread'

export default function LeadDetail({ leadId, onBack }) {
  const [lead, setLead] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    async function loadDetail() {
      setLoading(true)

      const [leadResult, appointmentsResult, messagesResult] = await Promise.all([
        supabase.from('leads').select('id, name, phone, status, clinics(name)').eq('id', leadId).single(),
        supabase
          .from('appointments')
          .select('id, date, time, status')
          .eq('lead_id', leadId)
          .order('date', { ascending: true })
          .order('time', { ascending: true }),
        supabase
          .from('messages')
          .select('id, content, direction, created_at')
          .eq('lead_id', leadId)
          .order('created_at', { ascending: true }),
      ])

      if (!active) return

      const firstError = leadResult.error || appointmentsResult.error || messagesResult.error

      if (firstError) {
        setError(firstError.message)
      } else {
        setLead(leadResult.data)
        setAppointments(appointmentsResult.data)
        setMessages(messagesResult.data)
        setError(null)
      }
      setLoading(false)
    }

    loadDetail()
    return () => {
      active = false
    }
  }, [leadId])

  if (loading) {
    return <p className="p-6 text-gray-500">Loading lead…</p>
  }

  if (error) {
    return <p className="p-6 text-red-600">Failed to load lead: {error}</p>
  }

  return (
    <div className="p-6">
      <button onClick={onBack} className="mb-4 text-sm font-medium text-gray-500 hover:text-gray-700">
        ← Back to Leads
      </button>

      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
        <h1 className="text-2xl font-semibold text-gray-900">{lead.name}</h1>
        <p className="mt-1 text-sm text-gray-700">{lead.phone}</p>
        <p className="mt-1 text-sm text-gray-700">{lead.clinics?.name}</p>
        <div className="mt-2">
          <LeadStatusBadge status={lead.status} />
        </div>
      </div>

      <div className="mb-6">
        <h2 className="mb-2 text-lg font-semibold text-gray-900">Appointment history</h2>
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Date</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Time</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td className="px-4 py-2 text-sm text-gray-900">
                    {new Date(appointment.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-700">
                    {new Date(`${appointment.date}T${appointment.time}`).toLocaleTimeString([], {
                      timeStyle: 'short',
                    })}
                  </td>
                  <td className="px-4 py-2 text-sm">
                    <AppointmentStatusBadge status={appointment.status} />
                  </td>
                </tr>
              ))}
              {appointments.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-sm text-gray-500">
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-lg font-semibold text-gray-900">Conversation</h2>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          {messages.length === 0 ? (
            <p className="text-sm text-gray-500">No messages found.</p>
          ) : (
            <MessageThread messages={messages} />
          )}
        </div>
      </div>
    </div>
  )
}
