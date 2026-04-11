import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../../api'
import Navbar from '../Navbar'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    API.get('/dashboard/')
      .then(r => setData(r.data))
      .catch(() => { localStorage.clear(); navigate('/login') })
    API.get('/users/')
      .then(r => setUsers(r.data))
  }, [])

  const sendRequest = async (userId) => {
    try {
      await API.post(`/connect/${userId}/`)
      alert('Connection request sent!')
    } catch (e) {
      alert(e.response?.data?.message || e.response?.data?.error || 'Error')
    }
  }

  const acceptRequest = async (reqId) => {
    await API.post(`/connect/accept/${reqId}/`)
    const r = await API.get('/dashboard/')
    setData(r.data)
  }

  const declineRequest = async (reqId) => {
    await API.post(`/connect/decline/${reqId}/`)
    const r = await API.get('/dashboard/')
    setData(r.data)
  }

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase())
  )

  if (!data) return (
    <div className="min-h-screen bg-[oklch(4.7%_0.09_281)] flex items-center justify-center text-white">
      Loading...
    </div>
  )

  return (
    <div className="min-h-screen bg-[oklch(4.7%_0.09_281)] text-white">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Welcome back, {data.profile.username}! 👋</h1>
          <p className="text-gray-400 mt-1">{data.profile.email}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Study Sessions */}
          <div className="bg-white/5 border border-blue-800 rounded-xl p-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">My Study Sessions</h2>
              <Link to="/create-session" className="text-sm bg-blue-700 hover:bg-blue-600 px-3 py-1 rounded-lg transition">
                + New
              </Link>
            </div>
            {data.sessions.length === 0 ? (
              <p className="text-gray-500 text-sm">No sessions yet. Create one!</p>
            ) : (
              <ul className="space-y-3">
                {data.sessions.map(s => (
                  <li key={s.id} className="bg-white/5 rounded-lg p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">{s.subject_name}</p>
                        <p className="text-gray-400 text-xs mt-1">
                          {new Date(s.scheduled_at).toLocaleString()} · {s.duration_mins} min
                        </p>
                        {s.notes && <p className="text-gray-400 text-xs mt-1">{s.notes}</p>}
                      </div>
                      <Link to={`/messages/${s.id}`}
                        className="text-xs text-blue-400 hover:text-blue-300 ml-2 mt-1">
                        💬 Chat
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Pending Requests */}
          <div className="bg-white/5 border border-blue-800 rounded-xl p-5">
            <h2 className="text-lg font-semibold mb-4">Pending Connection Requests</h2>
            {data.pending_requests.length === 0 ? (
              <p className="text-gray-500 text-sm">No pending requests.</p>
            ) : (
              <ul className="space-y-3">
                {data.pending_requests.map(r => (
                  <li key={r.id} className="bg-white/5 rounded-lg p-3 flex items-center justify-between">
                    <span className="font-medium">{r.sender_username}</span>
                    <div className="flex gap-2">
                      <button onClick={() => acceptRequest(r.id)}
                        className="text-xs bg-green-700 hover:bg-green-600 px-3 py-1 rounded-lg transition">
                        Accept
                      </button>
                      <button onClick={() => declineRequest(r.id)}
                        className="text-xs bg-red-800 hover:bg-red-700 px-3 py-1 rounded-lg transition">
                        Decline
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Find Users */}
          <div className="bg-white/5 border border-blue-800 rounded-xl p-5 md:col-span-2">
            <h2 className="text-lg font-semibold mb-4">Find Study Buddies</h2>
            <input
              type="text"
              placeholder="Search by username..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-gray-700/50 border border-blue-700 rounded-lg px-3 py-2 w-full mb-4 focus:outline-none focus:border-blue-400"
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredUsers.slice(0, 9).map(u => (
                <div key={u.id} className="bg-white/5 rounded-lg p-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{u.username}</p>
                  </div>
                  <button onClick={() => sendRequest(u.id)}
                    className="text-xs bg-blue-700 hover:bg-blue-600 px-2 py-1 rounded transition">
                    Connect
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
