import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import API from '../../api'
import Navbar from '../Navbar'

export default function Messages() {
  const { sessionId } = useParams()
  const [messages, setMessages] = useState([])
  const [session, setSession] = useState(null)
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const bottomRef = useRef(null)
  const myUsername = localStorage.getItem('username') // set at login

  const fetchMessages = () => {
    API.get(`/sessions/${sessionId}/messages/`).then(r => setMessages(r.data))
  }

  useEffect(() => {
    API.get(`/sessions/${sessionId}/`).then(r => setSession(r.data))
    fetchMessages()
    const interval = setInterval(fetchMessages, 4000) // poll every 4s
    return () => clearInterval(interval)
  }, [sessionId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!content.trim()) return
    setError('')
    try {
      await API.post(`/sessions/${sessionId}/messages/`, { content })
      setContent('')
      fetchMessages()
    } catch (e) {
      setError('Failed to send message.')
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="min-h-screen bg-[oklch(4.7%_0.09_281)] text-white flex flex-col">
      <Navbar />

      {/* Session info bar */}
      {session && (
        <div className="bg-white/5 border-b border-blue-900 px-6 py-3 flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-white text-sm">← Back</Link>
          <div>
            <span className="font-semibold">{session.subject_name}</span>
            <span className="text-gray-400 text-sm ml-3">
              {new Date(session.scheduled_at).toLocaleString()} · {session.duration_mins} min
            </span>
          </div>
          <span className="ml-auto text-xs text-gray-500">
            {session.participants_info?.map(p => p.username).join(', ')}
          </span>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 max-w-3xl w-full mx-auto">
        {messages.length === 0 && (
          <p className="text-center text-gray-500 mt-10">No messages yet. Start the conversation!</p>
        )}
        {messages.map(m => {
          const isMine = m.sender_username === myUsername
          return (
            <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-sm rounded-2xl px-4 py-2 ${isMine
                ? 'bg-blue-700 rounded-br-sm'
                : 'bg-white/10 rounded-bl-sm'}`}>
                {!isMine && (
                  <p className="text-xs font-semibold text-blue-300 mb-1">{m.sender_username}</p>
                )}
                <p className="text-sm">{m.content}</p>
                <p className="text-xs text-gray-400 mt-1 text-right">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-blue-900 px-6 py-4 max-w-3xl w-full mx-auto">
        {error && <p className="text-red-400 text-sm mb-2">{error}</p>}
        <div className="flex gap-3">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            placeholder="Type a message... (Enter to send)"
            className="flex-1 bg-gray-700/50 border border-blue-700 rounded-xl px-4 py-2 focus:outline-none focus:border-blue-400 resize-none"
          />
          <button
            onClick={sendMessage}
            className="bg-blue-700 hover:bg-blue-600 px-5 py-2 rounded-xl font-semibold transition"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
