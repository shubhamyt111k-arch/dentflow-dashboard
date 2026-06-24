import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Login from './Login'
import Home from './Home'
import LeadList from './LeadList'
import AppointmentList from './AppointmentList'
import ConversationsList from './ConversationsList'
import EmergencyAlerts from './EmergencyAlerts'

const SCREENS = [
  { label: 'Home', value: 'home' },
  { label: 'Leads', value: 'leads' },
  { label: 'Appointments', value: 'appointments' },
  { label: 'Conversations', value: 'conversations' },
  { label: 'Emergency Alerts', value: 'alerts' },
]

function Dashboard() {
  const [screen, setScreen] = useState('home')

  return (
    <div>
      <nav className="flex items-center justify-between border-b border-muted/20 bg-white px-6 py-3 shadow-sm">
        <div className="flex items-center gap-6">
          <span className="text-lg font-semibold tracking-tight text-brand">DentFlow</span>
          <div className="flex gap-4">
            {SCREENS.map((s) => (
              <button
                key={s.value}
                onClick={() => setScreen(s.value)}
                className={`border-b-2 px-1 py-1 text-sm font-medium transition-colors ${
                  screen === s.value
                    ? 'border-brand text-brand'
                    : 'border-transparent text-muted hover:text-charcoal'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="text-sm font-medium text-muted hover:text-charcoal"
        >
          Log out
        </button>
      </nav>
      {screen === 'home' && <Home />}
      {screen === 'leads' && <LeadList />}
      {screen === 'appointments' && <AppointmentList />}
      {screen === 'conversations' && <ConversationsList />}
      {screen === 'alerts' && <EmergencyAlerts />}
    </div>
  )
}

function App() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => {
      subscription.subscription.unsubscribe()
    }
  }, [])

  if (session === undefined) {
    return null
  }

  return session ? <Dashboard /> : <Login />
}

export default App
