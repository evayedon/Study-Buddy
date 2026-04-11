import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import axios from 'axios'

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    setError('')
    if (!username || !password) { setError('All fields are required'); return }
    setLoading(true)
    try {
      const response = await axios.post('http://127.0.0.1:8000/login/', { username, password })
      localStorage.setItem('access', response.data.access)
      localStorage.setItem('refresh', response.data.refresh)
      localStorage.setItem('username', username)
      navigate('/dashboard')
    } catch (e) {
      setError(e.response?.data?.error || 'Login failed. Please try again.')
      setLoading(false)
    }
  }

  const handleKey = (e) => { if (e.key === 'Enter') handleSubmit() }

  return (
    <div className='flex justify-center items-center min-h-screen bg-[oklch(4.7%_0.09_281.288)]'>
      <div className='flex flex-col border border-blue-500 rounded-xl justify-center items-center w-[90%] max-w-sm p-10'>
        <p className='text-3xl font-bold mb-2 text-white'>Log In</p>
        <p className='text-gray-400 text-sm mb-8'>Welcome back to Study Buddy</p>

        {error && <p className='text-red-400 text-sm mb-4 text-center'>{error}</p>}

        <div className='w-full font-bold text-white space-y-4'>
          <div>
            <h1 className='text-white p-1 text-sm'>Username</h1>
            <input
              onChange={e => setUsername(e.target.value)}
              onKeyDown={handleKey}
              type='text'
              required
              className='border bg-gray-500/45 focus:outline-none border-blue-500 px-2 py-2 rounded-lg w-full'
            />
          </div>

          <div>
            <h1 className='text-white p-1 text-sm'>Password</h1>
            <input
              onChange={e => setPassword(e.target.value)}
              onKeyDown={handleKey}
              required
              type='password'
              className='border bg-gray-500/45 rounded-lg px-2 py-2 w-full focus:outline-none border-blue-500'
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className='text-white bg-blue-700 p-3 font-bold rounded-xl mt-8 mb-4 hover:bg-blue-600 hover:cursor-pointer disabled:bg-blue-900 w-full transition'
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
        <div className='text-white text-sm'>
          Don't have an account?{' '}
          <Link to='/register' className='text-blue-500'><u>Sign Up</u></Link>
        </div>
      </div>
    </div>
  )
}
