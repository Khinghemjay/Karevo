import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import Verify from './pages/Verify'
import Appointments from './pages/Appointments'
import EHR from './pages/EHR'
import Assistant from './pages/Assistant'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import DashboardLayout from './components/DashboardLayout'
import SOSModal from './components/SOSModal'
import AuthModal from './components/AuthModal'
import BookingModal from './components/BookingModal'
import Toast from './components/Toast'

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }
  
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />
  }
  
  return children
}

function AppContent() {
  const navigate = useNavigate()
  const { user, login, register, logout, isAuthenticated, loading } = useAuth()
  const [isSOSOpen, setIsSOSOpen] = useState(false)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' })

  // Show loading spinner while auth is initializing
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-500">Loading Karevo...</p>
        </div>
      </div>
    )
  }

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
  }

  const showAuthModal = (mode = 'login') => {
    setAuthMode(mode)
    setIsAuthOpen(true)
  }

  const handleAuth = async (data) => {
    try {
      let userData;
      if (authMode === 'login') {
        userData = await login(data.email, data.password)
        showToast('Welcome back!')
      } else {
        userData = await register(data)
        showToast('Account created successfully!')
      }
      setIsAuthOpen(false)
      
      // Redirect based on user role
      if (userData.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }
    } catch (error) {
      let errorMessage = 'Authentication failed. Please try again.';
      
      if (error.response) {
        errorMessage = error.response.data?.message || errorMessage;
      } else if (error.request) {
        errorMessage = 'Cannot connect to server. Please ensure the backend is running.';
      } else {
        errorMessage = error.message || errorMessage;
      }
      
      showToast(errorMessage, 'error')
    }
  }

  const handleBooking = () => {
    setIsBookingOpen(false)
    showToast('Appointment booked successfully!')
  }

  const triggerSOS = () => {
    setIsSOSOpen(true)
  }

  const handleLogout = () => {
    logout()
    showToast('Logged out successfully')
  }

  // Determine if we should show Navbar (only on public pages)
  const isPublicPage = !isAuthenticated || window.location.pathname === '/'

  return (
    <div className="min-h-screen bg-background">
      {isPublicPage && (
        <Navbar 
          user={user} 
          onAuthClick={showAuthModal} 
          onLogout={handleLogout}
        />
      )}
      
      <Routes>
        <Route path="/" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Landing onAuthClick={showAuthModal} onSOS={triggerSOS} />
        } />
        <Route path="/verify" element={<Verify />} />
        
        {/* Protected routes with DashboardLayout */}
        <Route path="/appointments" element={
          <ProtectedRoute>
            <DashboardLayout onSOS={triggerSOS}>
              <Appointments onBookClick={() => setIsBookingOpen(true)} />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/ehr" element={
          <ProtectedRoute>
            <DashboardLayout onSOS={triggerSOS}>
              <EHR />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/assistant" element={
          <ProtectedRoute>
            <DashboardLayout onSOS={triggerSOS}>
              <Assistant />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['patient', 'doctor']}>
            <Dashboard onSOS={triggerSOS} />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin', 'doctor']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
      </Routes>

      <SOSModal isOpen={isSOSOpen} onClose={() => setIsSOSOpen(false)} />
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        mode={authMode}
        onAuth={handleAuth}
      />
      <BookingModal 
        isOpen={isBookingOpen} 
        onClose={() => setIsBookingOpen(false)}
        onConfirm={handleBooking}
      />
      <Toast show={toast.show} message={toast.message} type={toast.type} />
    </div>
  )
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App
