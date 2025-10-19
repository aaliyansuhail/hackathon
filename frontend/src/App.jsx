import { Routes, Route, Navigate } from 'react-router-dom'
import Signup from './pages/Signup'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import StoredReports from './pages/StoredReports'
import VitalsForm from './pages/VitalsForm'
import StoredVitals from './pages/StoredVitals'
import Timeline from './pages/Timeline'
import ChatBot from './pages/ChatBot'
import ProtectedRoute from './components/ProtectedRoute'
import PublicRoute from './components/PublicRoute'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/stored-reports" element={<ProtectedRoute><StoredReports /></ProtectedRoute>} />
      <Route path="/vitals" element={<ProtectedRoute><VitalsForm /></ProtectedRoute>} />
      <Route path="/stored-vitals" element={<ProtectedRoute><StoredVitals /></ProtectedRoute>} />
      <Route path="/timeline" element={<ProtectedRoute><Timeline /></ProtectedRoute>} />
      <Route path="/chat-bot" element={<ProtectedRoute><ChatBot /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
