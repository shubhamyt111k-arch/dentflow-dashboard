import { useEffect, useState } from 'react'
import { Users, CalendarDays, CheckCircle2, AlertTriangle } from 'lucide-react'
import { supabase } from './lib/supabase'

function getWeekRange() {
  const now = new Date()
  const day = now.getDay()
  const diffToMonday = (day === 0 ? -6 : 1) - day

  const monday = new Date(now)
  monday.setDate(now.getDate() + diffToMonday)
  monday.setHours(0, 0, 0, 0)

  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)

  const fmt = (d) => d.toISOString().slice(0, 10)
  return { start: fmt(monday), end: fmt(sunday) }
}

export default function Home() {
  const [kpis, setKpis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function loadKpis() {
      setLoading(true)
      const { start, end } = getWeekRange()

      const [totalLeads, inactiveLeads, appointmentsThisWeek, appointmentsCompletedThisWeek] =
        await Promise.all([
          supabase.from('leads').select('id', { count: 'exact', head: true }),
          supabase.from('leads').select('id', { count: 'exact', head: true }).eq('status', 'inactive'),
          supabase
            .from('appointments')
            .select('id', { count: 'exact', head: true })
            .gte('date', start)
            .lte('date', end),
          supabase
            .from('appointments')
            .select('id', { count: 'exact', head: true })
            .gte('date', start)
            .lte('date', end)
            .eq('status', 'completed'),
        ])

      const firstError =
        totalLeads.error ||
        inactiveLeads.error ||
        appointmentsThisWeek.error ||
        appointmentsCompletedThisWeek.error

      if (firstError) {
        setError(firstError.message)
      } else {
        setKpis({
          totalLeads: totalLeads.count,
          inactiveLeads: inactiveLeads.count,
          appointmentsThisWeek: appointmentsThisWeek.count,
          appointmentsCompletedThisWeek: appointmentsCompletedThisWeek.count,
        })
        setError(null)
      }
      setLoading(false)
    }

    loadKpis()
  }, [])

  if (loading) {
    return <p className="p-6 text-muted">Loading dashboard…</p>
  }

  if (error) {
    return <p className="p-6 text-urgent">Failed to load dashboard: {error}</p>
  }

  const cards = [
    { label: 'Total leads', value: kpis.totalLeads, icon: Users, urgent: false },
    {
      label: 'Appointments this week',
      value: kpis.appointmentsThisWeek,
      icon: CalendarDays,
      urgent: false,
    },
    {
      label: 'Completed this week',
      value: kpis.appointmentsCompletedThisWeek,
      icon: CheckCircle2,
      urgent: false,
    },
    { label: 'Inactive leads', value: kpis.inactiveLeads, icon: AlertTriangle, urgent: true },
  ]

  return (
    <div className="p-6">
      <h1 className="mb-4 text-3xl font-semibold tracking-tight text-charcoal">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className={`flex items-start gap-3 rounded-lg border-l-4 bg-white p-4 shadow-sm ${
                card.urgent ? 'border-l-urgent' : 'border-l-brand'
              }`}
            >
              <Icon className={card.urgent ? 'text-urgent' : 'text-brand'} size={20} />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  {card.label}
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-charcoal">
                  {card.value}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
