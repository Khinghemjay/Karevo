import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

export default function Navbar({ user, onAuthClick, onLogout }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const location = useLocation()
  const isLanding = location.pathname === '/'
  
  // Get user name from user object
  const userName = user?.name || user?.user_metadata?.name || ''

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/verify', label: 'Verify' },
    { href: '/appointments', label: 'Appointments' },
    { href: '/ehr', label: 'Records' },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-sm border-b border-gray-200 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex items-center justify-between h-full">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <span className="text-xl font-bold text-gray-900">Karevo</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {isLanding ? (
              <>
                <a href="#features" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">Features</a>
                <a href="#how-it-works" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">How It Works</a>
                <a href="#about" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">About</a>
                <a href="#contact" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">Contact</a>
              </>
            ) : (
              navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  to={link.href}
                  className="text-sm font-medium text-gray-600 hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              ))
            )}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-4">
                {userName && (
                  <span className="text-sm font-medium text-gray-700">
                    {userName}
                  </span>
                )}
                <Link 
                  to="/dashboard" 
                  className="text-sm font-medium text-gray-600 hover:text-primary"
                >
                  Dashboard
                </Link>
                {user.role === 'admin' && (
                  <Link 
                    to="/admin" 
                    className="text-sm font-medium text-gray-600 hover:text-primary"
                  >
                    Admin
                  </Link>
                )}
                {user.role === 'doctor' && (
                  <Link 
                    to="/admin" 
                    className="text-sm font-medium text-gray-600 hover:text-primary"
                  >
                    Doctor Portal
                  </Link>
                )}
                <button 
                  onClick={onLogout}
                  className="text-sm font-medium text-gray-600 hover:text-primary"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <button 
                  onClick={() => onAuthClick('login')}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary transition-colors"
                >
                  Sign In
                </button>
                <button 
                  onClick={() => onAuthClick('register')}
                  className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-dark transition-colors"
                >
                  Get Started
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-4 space-y-3">
            {isLanding ? (
              <>
                <a href="#features" className="block text-sm font-medium text-gray-600">Features</a>
                <a href="#how-it-works" className="block text-sm font-medium text-gray-600">How It Works</a>
                <a href="#about" className="block text-sm font-medium text-gray-600">About</a>
                <a href="#contact" className="block text-sm font-medium text-gray-600">Contact</a>
              </>
            ) : (
              navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  to={link.href}
                  className="block text-sm font-medium text-gray-600"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))
            )}
            <hr className="border-gray-200" />
            {user ? (
              <>
                {userName && (
                  <span className="block text-sm font-medium text-gray-700">{userName}</span>
                )}
                <Link to="/dashboard" className="block text-sm font-medium text-gray-600">Dashboard</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="block text-sm font-medium text-gray-600">Admin</Link>
                )}
                {user.role === 'doctor' && (
                  <Link to="/admin" className="block text-sm font-medium text-gray-600">Doctor Portal</Link>
                )}
                <button onClick={onLogout} className="block text-sm font-medium text-gray-600">Sign Out</button>
              </>
            ) : (
              <div className="flex gap-3">
                <button 
                  onClick={() => { onAuthClick('login'); setIsMobileMenuOpen(false); }}
                  className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md"
                >
                  Sign In
                </button>
                <button 
                  onClick={() => { onAuthClick('register'); setIsMobileMenuOpen(false); }}
                  className="flex-1 px-4 py-2 text-sm font-medium bg-primary text-white rounded-md"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
