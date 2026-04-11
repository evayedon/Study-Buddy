import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Register from './components/pages/Register'
import Login from './components/pages/Login'
import Dashboard from './components/pages/Dashboard'
import Profile from './components/pages/Profile'
import Subjects from './components/pages/Subjects'
import CreateSession from './components/pages/CreateSession'
import Messages from './components/pages/Messages'
import './App.css'

function PrivateRoute({ children }) {
  const token = localStorage.getItem('access')
  return token ? children : <Navigate to="/login" />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/subjects" element={<PrivateRoute><Subjects /></PrivateRoute>} />
        <Route path="/create-session" element={<PrivateRoute><CreateSession /></PrivateRoute>} />
        <Route path="/messages/:sessionId" element={<PrivateRoute><Messages /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
