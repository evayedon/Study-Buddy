import { useEffect, useState } from 'react'
import API from '../../api'
import Navbar from '../Navbar'

export default function Profile() {
  const [profile, setProfile] = useState(null)
  const [bio, setBio] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    API.get('/profile/').then(r => {
      setProfile(r.data)
      setBio(r.data.bio || '')
    })
  }, [])

  const handleSave = async () => {
    const r = await API.put('/profile/', { bio })
    setProfile(r.data)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!profile) return (
    <div className="min-h-screen bg-[oklch(4.7%_0.09_281)] flex items-center justify-center text-white">
      Loading...
    </div>
  )

  return (
    <div className="min-h-screen bg-[oklch(4.7%_0.09_281)] text-white">
      <Navbar />
      <div className="max-w-xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">My Profile</h1>

        <div className="bg-white/5 border border-blue-800 rounded-xl p-6 space-y-5">
          {/* Avatar placeholder */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-blue-700 flex items-center justify-center text-2xl font-bold">
              {profile.username?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-xl font-semibold">{profile.username}</p>
              <p className="text-gray-400 text-sm">{profile.email}</p>
              <p className="text-gray-500 text-xs mt-1">
                Member since {new Date(profile.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Bio</label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={4}
              placeholder="Tell other students about yourself..."
              className="w-full bg-gray-700/50 border border-blue-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 resize-none"
            />
          </div>

          <button
            onClick={handleSave}
            className="w-full bg-blue-700 hover:bg-blue-600 py-2 rounded-xl font-semibold transition"
          >
            {saved ? '✓ Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
