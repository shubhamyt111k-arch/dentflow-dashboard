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
      <nav className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
        <div className="flex gap-4">
          {SCREENS.map((s) => (
            <button
              key={s.value}
              onClick={() => setScreen(s.value)}
              className={`text-sm font-medium ${
                screen === s.value ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="text-sm font-medium text-gray-500 hover:text-gray-700"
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
