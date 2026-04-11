import { Link, useNavigate } from 'react-router-dom'
import API from '../api'

export default function Navbar() {
  const navigate = useNavigate()

  const handleLogout = async () => {
    const refresh = localStorage.getItem('refresh')
    try {
      await API.post('/logout/', { refresh })
    } catch (e) { /* ignore */ }
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    navigate('/login')
  }

  return (
    <nav className="bg-[oklch(10%_0.09_281)] border-b border-blue-800 px-6 py-3 flex items-center justify-between">
      <Link to="/dashboard" className="text-white text-xl font-bold tracking-wide">
        📚 Study Buddy
      </Link>
      <div className="flex gap-6 text-sm font-medium">
        <Link to="/dashboard" className="text-gray-300 hover:text-white transition">Dashboard</Link>
        <Link to="/subjects" className="text-gray-300 hover:text-white transition">Subjects</Link>
        <Link to="/create-session" className="text-gray-300 hover:text-white transition">New Session</Link>
        <Link to="/profile" className="text-gray-300 hover:text-white transition">Profile</Link>
        <button onClick={handleLogout} className="text-red-400 hover:text-red-300 transition">Logout</button>
      </div>
    </nav>
  )
}
