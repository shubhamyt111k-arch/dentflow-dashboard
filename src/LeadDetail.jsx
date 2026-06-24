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
    return <p className="p-6 text-muted">Loading lead…</p>
  }

  if (error) {
    return <p className="p-6 text-urgent">Failed to load lead: {error}</p>
  }

  return (
    <div className="p-6">
      <button onClick={onBack} className="mb-4 text-sm font-medium text-muted hover:text-charcoal">
        ← Back to Leads
      </button>

      <div className="mb-6 rounded-lg border border-muted/20 bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-charcoal">{lead.name}</h1>
        <p className="mt-1 text-sm text-muted">{lead.phone}</p>
        <p className="mt-1 text-sm text-muted">{lead.clinics?.name}</p>
        <div className="mt-2">
          <LeadStatusBadge status={lead.status} />
        </div>
      </div>

      <div className="mb-6">
        <h2 className="mb-2 text-lg font-semibold tracking-tight text-charcoal">Appointment history</h2>
        <div className="overflow-x-auto rounded-lg border border-muted/20 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-muted/15">
            <thead className="bg-cream">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Time</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-muted/10 bg-white">
              {appointments.map((appointment) => (
                <tr key={appointment.id} className="hover:bg-cream">
                  <td className="px-4 py-3 text-sm text-charcoal">
                    {new Date(appointment.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted">
                    {new Date(`${appointment.date}T${appointment.time}`).toLocaleTimeString([], {
                      timeStyle: 'short',
                    })}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <AppointmentStatusBadge status={appointment.status} />
                  </td>
                </tr>
              ))}
              {appointments.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-sm text-muted">
                    No appointments yet for this patient.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-lg font-semibold tracking-tight text-charcoal">Conversation</h2>
        <div className="rounded-lg border border-muted/20 bg-white p-4 shadow-sm">
          {messages.length === 0 ? (
            <p className="text-sm text-muted">No messages yet with this patient.</p>
          ) : (
            <MessageThread messages={messages} />
          )}
        </div>
      </div>
    </div>
  )
}
