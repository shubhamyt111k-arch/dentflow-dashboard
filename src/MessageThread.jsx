export default function MessageThread({ messages }) {
  return (
    <>
      {messages.map((m) => (
        <div
          key={m.id}
          className={`mb-3 flex ${m.direction === 'outgoing' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-md rounded-lg px-3 py-2 text-sm ${
              m.direction === 'outgoing' ? 'bg-brand text-white' : 'bg-cream text-charcoal'
            }`}
          >
            {m.content}
          </div>
        </div>
      ))}
    </>
  )
}
