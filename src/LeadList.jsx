import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import LeadDetail from './LeadDetail'

export function StatusBadge({ status }) {
  if (!status) return <span className="text-muted">—</span>

  const style = status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'

  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${style}`}>
      {status}
    </span>
  )
}

export default function LeadList() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedLeadId, setSelectedLeadId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadLeads() {
      setLoading(true)
      const { data, error } = await supabase
        .from('leads')
        .select('id, name, phone, status')
        .order('name', { ascending: true })

      if (!active) return

      if (error) {
        setError(error.message)
      } else {
        setLeads(data)
        setError(null)
      }
      setLoading(false)
    }

    loadLeads()
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return <p className="p-6 text-muted">Loading leads…</p>
  }

  if (error) {
    return <p className="p-6 text-urgent">Failed to load leads: {error}</p>
  }

  if (selectedLeadId) {
    return <LeadDetail leadId={selectedLeadId} onBack={() => setSelectedLeadId(null)} />
  }

  return (
    <div className="p-6">
      <h1 className="mb-4 text-3xl font-semibold tracking-tight text-charcoal">Leads</h1>
      <div className="overflow-x-auto rounded-lg border border-muted/20 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-muted/15">
          <thead className="bg-cream">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Phone</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-muted/10 bg-white">
            {leads.map((lead) => (
              <tr
                key={lead.id}
                onClick={() => setSelectedLeadId(lead.id)}
                className="cursor-pointer hover:bg-cream"
              >
                <td className="px-4 py-3 text-sm text-charcoal">{lead.name}</td>
                <td className="px-4 py-3 text-sm text-muted">{lead.phone}</td>
                <td className="px-4 py-3 text-sm">
                  <StatusBadge status={lead.status} />
                </td>
              </tr>
            ))}
            {leads.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-sm text-muted">
                  No leads yet — they'll appear here once a patient reaches out.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
