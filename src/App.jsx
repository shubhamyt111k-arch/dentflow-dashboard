import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Login from './Login'
import LeadList from './LeadList'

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

  return session ? <LeadList /> : <Login />
}

export default App
