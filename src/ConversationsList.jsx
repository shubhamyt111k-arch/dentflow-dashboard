import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import MessageThread from './MessageThread'

function dedupeByLead(messages) {
  const seen = new Set()
  const conversations = []

  for (const message of messages) {
    if (seen.has(message.lead_id)) continue
    seen.add(message.lead_id)
    conversations.push({
      leadId: message.lead_id,
      name: message.leads?.name,
      phone: message.leads?.phone,
      lastMessage: message.content,
      lastAt: message.created_at,
    })
  }

  return conversations
}

export default function ConversationsList() {
  const [conversations, setConversations] = useState([])
  const [loadingConversations, setLoadingConversations] = useState(true)
  const [selectedLeadId, setSelectedLeadId] = useState(null)
  const [messages, setMessages] = useState([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [reply, setReply] = useState('')
  const [error, setError] = useState(null)

  async function loadConversations() {
    setLoadingConversations(true)

    const { data, error } = await supabase
      .from('messages')
      .select('lead_id, content, created_at, leads(name, phone)')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setConversations(dedupeByLead(data))
      setError(null)
    }
    setLoadingConversations(false)
  }

  async function loadThread(leadId) {
    setLoadingMessages(true)

    const { data, error } = await supabase
      .from('messages')
      .select('id, content, direction, created_at')
      .eq('lead_id', leadId)
      .order('created_at', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setMessages(data)
      setError(null)
    }
    setLoadingMessages(false)
  }

  useEffect(() => {
    loadConversations()
  }, [])

  useEffect(() => {
    const channel = supabase
      .channel('messages-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          loadConversations()
          if (payload.new.lead_id === selectedLeadId) {
            setMessages((current) => [...current, payload.new])
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [selectedLeadId])

  function selectLead(leadId) {
    setSelectedLeadId(leadId)
    loadThread(leadId)
  }

  async function sendReply(e) {
    e.preventDefault()
    if (!reply.trim() || !selectedLeadId) return

    const { error } = await supabase
      .from('messages')
      .insert({ lead_id: selectedLeadId, content: reply, direction: 'outgoing' })

    if (error) {
      setError(error.message)
    } else {
      setReply('')
    }
  }

  const selectedConversation = conversations.find((c) => c.leadId === selectedLeadId)

  return (
    <div className="flex h-[calc(100vh-57px)] bg-cream">
      <div className="w-80 flex-shrink-0 overflow-y-auto border-r border-muted/20 bg-white">
        <h1 className="border-b border-muted/20 p-4 text-lg font-semibold tracking-tight text-charcoal">
          Conversations
        </h1>

        {loadingConversations && <p className="p-4 text-sm text-muted">Loading…</p>}

        {!loadingConversations && conversations.length === 0 && (
          <p className="p-4 text-sm text-muted">
            No conversations yet — they'll appear here once a patient messages in.
          </p>
        )}

        {conversations.map((c) => (
          <button
            key={c.leadId}
            onClick={() => selectLead(c.leadId)}
            className={`block w-full border-b border-muted/10 p-4 text-left hover:bg-cream ${
              selectedLeadId === c.leadId ? 'bg-cream' : ''
            }`}
          >
            <p className="text-sm font-medium text-charcoal">{c.name ?? c.phone}</p>
            <p className="truncate text-sm text-muted">{c.lastMessage}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-1 flex-col">
        {!selectedLeadId && (
          <p className="m-auto text-sm text-muted">Select a conversation to view messages.</p>
        )}

        {selectedLeadId && (
          <>
            <div className="border-b border-muted/20 bg-white p-4">
              <p className="text-sm font-medium text-charcoal">
                {selectedConversation?.name ?? selectedConversation?.phone}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {loadingMessages && <p className="text-sm text-muted">Loading messages…</p>}

              {!loadingMessages && <MessageThread messages={messages} />}
            </div>

            <form onSubmit={sendReply} className="flex gap-2 border-t border-muted/20 bg-white p-4">
              <input
                type="text"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Type a reply…"
                className="flex-1 rounded-md border border-muted/40 px-3 py-2 text-sm focus:border-brand focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
              >
                Send
              </button>
            </form>
          </>
        )}
      </div>

      {error && <p className="absolute bottom-4 left-4 text-sm text-urgent">{error}</p>}
    </div>
  )
}
