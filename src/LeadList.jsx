import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import LeadDetail from './LeadDetail'

export function StatusBadge({ status }) {
  if (!status) return <span className="text-gray-400">—</span>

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
    return <p className="p-6 text-gray-500">Loading leads…</p>
  }

  if (error) {
    return <p className="p-6 text-red-600">Failed to load leads: {error}</p>
  }

  if (selectedLeadId) {
    return <LeadDetail leadId={selectedLeadId} onBack={() => setSelectedLeadId(null)} />
  }

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-semibold text-gray-900">Leads</h1>
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Name</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Phone</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {leads.map((lead) => (
              <tr
                key={lead.id}
                onClick={() => setSelectedLeadId(lead.id)}
                className="cursor-pointer hover:bg-gray-50"
              >
                <td className="px-4 py-2 text-sm text-gray-900">{lead.name}</td>
                <td className="px-4 py-2 text-sm text-gray-700">{lead.phone}</td>
                <td className="px-4 py-2 text-sm">
                  <StatusBadge status={lead.status} />
                </td>
              </tr>
            ))}
            {leads.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-sm text-gray-500">
                  No leads found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
