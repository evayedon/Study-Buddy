import { useEffect, useState } from 'react'
import API from '../../api'
import Navbar from '../Navbar'

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'sciences', label: 'Sciences' },
  { value: 'humanities', label: 'Humanities' },
  { value: 'languages', label: 'Languages' },
  { value: 'business', label: 'Business & Social Sciences' },
  { value: 'arts', label: 'Arts & Technology' },
]

const LEVELS = [
  { value: '', label: 'All Levels' },
  { value: 'primary', label: 'Primary / JHS' },
  { value: 'high_school', label: 'SHS / High School' },
  { value: 'university', label: 'University' },
]

const CATEGORY_COLORS = {
  sciences: 'bg-blue-900/40 border-blue-700',
  humanities: 'bg-purple-900/40 border-purple-700',
  languages: 'bg-green-900/40 border-green-700',
  business: 'bg-yellow-900/40 border-yellow-700',
  arts: 'bg-pink-900/40 border-pink-700',
}

export default function Subjects() {
  const [subjects, setSubjects] = useState([])
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')

  useEffect(() => {
    const params = new URLSearchParams()
    if (category) params.append('category', category)
    if (level) params.append('level', level)
    API.get(`/subjects/?${params}`).then(r => setSubjects(r.data))
  }, [category, level])

  return (
    <div className="min-h-screen bg-[oklch(4.7%_0.09_281)] text-white">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold mb-6">Subjects</h1>

        {/* Filters */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="bg-gray-700/50 border border-blue-700 rounded-lg px-3 py-2 focus:outline-none"
          >
            {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <select
            value={level}
            onChange={e => setLevel(e.target.value)}
            className="bg-gray-700/50 border border-blue-700 rounded-lg px-3 py-2 focus:outline-none"
          >
            {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </div>

        {subjects.length === 0 ? (
          <p className="text-gray-500">No subjects found. Try adjusting the filters.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {subjects.map(s => (
              <div
                key={s.id}
                className={`border rounded-xl p-4 ${CATEGORY_COLORS[s.category] || 'bg-white/5 border-blue-800'}`}
              >
                <p className="font-semibold text-lg">{s.name}</p>
                <p className="text-gray-400 text-sm mt-1 capitalize">{s.category.replace('_', ' ')}</p>
                <p className="text-gray-500 text-xs mt-1">{LEVELS.find(l => l.value === s.level)?.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
