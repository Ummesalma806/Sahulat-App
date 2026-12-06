import { useCallback, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Splash from './components/Splash'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth, homePath } from './context/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import CustomerHome from './pages/CustomerHome'
import ProviderHome from './pages/ProviderHome'
import AdminHome from './pages/AdminHome'
import Receipt from './pages/Receipt'
import Track from './pages/Track'

export default function App() {
  const { user, loading } = useAuth()

  // Splash sirf pehli baar, sirf home ('/') par
  const [showSplash, setShowSplash] = useState(
    () => window.location.pathname === '/' && !sessionStorage.getItem('splashSeen')
  )
  const finishSplash = useCallback(() => {
    sessionStorage.setItem('splashSeen', '1')
    setShowSplash(false)
  }, [])

  return (
    <div className={`min-h-screen bg-stone-50 ${user ? 'app-theme' : ''}`}>
      <AnimatePresence>{showSplash && <Splash key="splash" onDone={finishSplash} />}</AnimatePresence>
      {!showSplash && (
        <>
          <Navbar />
          <Routes>
            <Route path="/" element={loading ? null : user ? <Navigate to={homePath(user.role)} replace /> : <Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/customer" element={<ProtectedRoute roles={['customer']}><CustomerHome /></ProtectedRoute>} />
            <Route path="/provider" element={<ProtectedRoute roles={['provider']}><ProviderHome /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminHome /></ProtectedRoute>} />
            <Route path="/receipt/:bookingId" element={<ProtectedRoute><Receipt /></ProtectedRoute>} />
            <Route path="/track/:trackingNo" element={<Track />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </>
      )}
    </div>
  )
}
