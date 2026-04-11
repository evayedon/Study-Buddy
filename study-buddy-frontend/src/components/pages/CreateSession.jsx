import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../../api'
import Navbar from '../Navbar'

export default function CreateSession() {
  const navigate = useNavigate()
  const [subjects, setSubjects] = useState([])
  const [form, setForm] = useState({
    subject: '',
    scheduled_at: '',
    duration_mins: 60,
    notes: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    API.get('/subjects/').then(r => setSubjects(r.data))
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async () => {
    setError('')
    if (!form.subject || !form.scheduled_at) {
      setError('Please fill in all required fields.')
      return
    }
    setLoading(true)
    try {
      const r = await API.post('/sessions/', form)
      navigate(`/messages/${r.data.id}`)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to create session.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[oklch(4.7%_0.09_281)] text-white">
      <Navbar />
      <div className="max-w-lg mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">Create Study Session</h1>

        <div className="bg-white/5 border border-blue-800 rounded-xl p-6 space-y-5">
          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Subject *</label>
            <select
              name="subject"
              value={form.subject}
              onChange={handleChange}
              className="w-full bg-gray-700/50 border border-blue-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
            >
              <option value="">Select a subject</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.level})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Date & Time *</label>
            <input
              type="datetime-local"
              name="scheduled_at"
              value={form.scheduled_at}
              onChange={handleChange}
              className="w-full bg-gray-700/50 border border-blue-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Duration (minutes)</label>
            <input
              type="number"
              name="duration_mins"
              min="15"
              max="480"
              value={form.duration_mins}
              onChange={handleChange}
              className="w-full bg-gray-700/50 border border-blue-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Topics to cover, meeting link, etc."
              className="w-full bg-gray-700/50 border border-blue-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 resize-none"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-blue-700 hover:bg-blue-600 disabled:bg-blue-900 py-2 rounded-xl font-semibold transition"
          >
            {loading ? 'Creating...' : 'Create Session'}
          </button>
        </div>
      </div>
    </div>
  )
}
