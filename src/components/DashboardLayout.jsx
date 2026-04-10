import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  Shield, 
  Users, 
  Activity,
  AlertTriangle,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Stethoscope,
  Building2,
  Sun,
  Moon,
  Bell,
  Clock,
  MapPin
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import ProfileModal from './ProfileModal'

// Role-based navigation items - EHR is first priority for patients
const getNavItems = (role) => {
  const commonItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  ]

  const patientItems = [
    { id: 'records', label: 'Health Records', icon: FileText, path: '/ehr' },
    { id: 'appointments', label: 'Appointments', icon: Calendar, path: '/appointments' },
    { id: 'verify', label: 'Verify Drug', icon: Shield, path: '/verify' },
    { id: 'assistant', label: 'AI Assistant', icon: Activity, path: '/assistant' },
  ]

  const providerItems = [
    { id: 'records', label: 'EHR', icon: FileText, path: '/ehr' },
    { id: 'appointments', label: 'Appointments', icon: Calendar, path: '/appointments' },
    { id: 'patients', label: 'Patients', icon: Users, path: '/ehr' },
    { id: 'assistant', label: 'AI Assistant', icon: Activity, path: '/assistant' },
  ]

  const adminItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/admin' },
    { id: 'users', label: 'Users', icon: Users, path: '/admin' },
    { id: 'providers', label: 'Providers', icon: Stethoscope, path: '/admin' },
    { id: 'verifications', label: 'Verifications', icon: Shield, path: '/admin' },
    { id: 'appointments', label: 'Appointments', icon: Calendar, path: '/admin' },
  ]

  switch (role) {
    case 'provider':
      return [...commonItems, ...providerItems]
    case 'admin':
      return [...adminItems]
    default:
      return [...commonItems, ...patientItems]
  }
}

// Mock notifications with detailed information - All locations in Ogbomoso
const getInitialNotifications = () => [
  {
    id: 1,
    type: 'share_request',
    title: 'Health Record Access Request',
    message: 'Airspace Hospital is requesting access to view your health records',
    hospital: 'Airspace Hospital',
    location: 'Ogbomoso Central',
    time: new Date().toISOString(),
    read: false,
    action: 'Approve'
  },
  {
    id: 2,
    type: 'test_result',
    title: 'New Test Result Added',
    message: 'Your recent blood test results have been added to your records',
    doctor: 'Dr. Adesuwa Adeyemi',
    hospital: 'MedCare Clinic',
    location: 'Ogbomoso',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    read: false
  },
  {
    id: 3,
    type: 'reminder',
    title: 'Activity Reminder',
    message: 'Remember to take your medication at 8:00 PM',
    activity: 'Medication Reminder',
    time: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    read: true
  }
]

function NotificationBar({ notifications, onDismiss, onAction, isDark }) {
  const [expanded, setExpanded] = useState(null)
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const borderColor = isDark ? 'border-slate-700' : 'border-gray-200'

  const formatTime = (timeString) => {
    const date = new Date(timeString)
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    if (minutes < 60) return `${minutes} min ago`
    if (hours < 24) return `${hours} hours ago`
    return date.toLocaleDateString()
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'share_request':
        return <Building2 className="text-blue-400" size={18} />
      case 'test_result':
        return <FileText className="text-green-400" size={18} />
      case 'reminder':
        return <Clock className="text-amber-400" size={18} />
      default:
        return <Bell className="text-gray-400" size={18} />
    }
  }

  const getNotificationColor = (type, read) => {
    if (read) return isDark ? 'bg-slate-700/50' : 'bg-gray-50'
    switch (type) {
      case 'share_request':
        return isDark ? 'bg-blue-500/10 border-blue-500/30' : 'bg-blue-50 border-blue-200'
      case 'test_result':
        return isDark ? 'bg-green-500/10 border-green-500/30' : 'bg-green-50 border-green-200'
      case 'reminder':
        return isDark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'
      default:
        return isDark ? 'bg-slate-700' : 'bg-gray-50'
    }
  }

  return (
    <div className={`${bgCard} border-b ${borderColor} p-3`}>
      <div className="flex items-center gap-2 mb-2">
        <Bell size={16} className={isDark ? 'text-blue-400' : 'text-blue-600'} />
        <span className={`text-sm font-medium ${textMain}`}>Notifications</span>
        <span className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-600'}`}>
          {notifications.filter(n => !n.read).length} new
        </span>
      </div>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {notifications.map((notification) => (
          <div 
            key={notification.id}
            className={`p-3 rounded-lg border transition-all cursor-pointer ${getNotificationColor(notification.type, notification.read)} ${expanded === notification.id ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setExpanded(expanded === notification.id ? null : notification.id)}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {getNotificationIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className={`text-sm font-medium ${textMain}`}>{notification.title}</p>
                  <span className={`text-xs ${textSub}`}>{formatTime(notification.time || notification.timestamp)}</span>
                </div>
                <p className={`text-xs ${textSub} mt-0.5 line-clamp-2`}>{notification.message}</p>
                {expanded === notification.id && (
                  <div className={`mt-3 pt-2 border-t ${isDark ? 'border-slate-600' : 'border-gray-200'} space-y-1`}>
                    {notification.type === 'share_request' && (
                      <>
                        <div className="flex items-center gap-1 text-xs text-blue-400">
                          <Building2 size={12} />
                          <span>{notification.hospital}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <MapPin size={12} />
                          <span>{notification.location}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={(e) => { e.stopPropagation(); onAction(notification.id, 'approve') }} className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded hover:bg-green-500/30">Approve</button>
                          <button onClick={(e) => { e.stopPropagation(); onAction(notification.id, 'deny') }} className="px-3 py-1 bg-red-500/20 text-red-400 text-xs rounded hover:bg-red-500/30">Deny</button>
                        </div>
                      </>
                    )}
                    {notification.type === 'test_result' && (
                      <>
                        <div className="flex items-center gap-1 text-xs text-green-400">
                          <Stethoscope size={12} />
                          <span>{notification.doctor}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <Building2 size={12} />
                          <span>{notification.hospital}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <MapPin size={12} />
                          <span>{notification.location}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock size={12} />
                          <span>{new Date(notification.timestamp).toLocaleString()}</span>
                        </div>
                      </>
                    )}
                    {notification.type === 'reminder' && (
                      <div className="flex items-center gap-1 text-xs text-amber-400">
                        <Activity size={12} />
                        <span>{notification.activity}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              {!notification.read && <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function DashboardLayout({ children, activeTab, onTabChange, showSOS, onSOS }) {
  const { user, logout, updateUser } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifications, setNotifications] = useState(getInitialNotifications)
  
  const userName = user?.name || user?.user_metadata?.name || 'Olusegun'
  const userRole = user?.role || 'patient'
  const navItems = getNavItems(userRole)

  const handleNotificationAction = (id, action) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const isDark = theme === 'dark'
  const bgMain = isDark ? 'bg-slate-900' : 'bg-gray-50'
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const bgSidebar = isDark ? 'bg-slate-800' : 'bg-white'
  const borderColor = isDark ? 'border-slate-700' : 'border-gray-200'
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'

  const getRoleBadge = () => {
    switch (userRole) {
      case 'admin':
        return { label: 'Admin', color: isDark ? 'bg-purple-900/50 text-purple-300' : 'bg-purple-100 text-purple-700' }
      case 'doctor':
        return { label: userName || 'Doctor', color: isDark ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-700' }
      default:
        return { label: userName || 'Patient', color: isDark ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-700' }
    }
  }

  const roleBadge = getRoleBadge()

  const sosButtonClass = isDark 
    ? 'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mt-4 transition-colors bg-red-900/30 text-red-400 hover:bg-red-900/50'
    : 'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mt-4 transition-colors bg-red-50 text-red-600 hover:bg-red-100'

  const getNavLinkClass = (item) => {
    const isActive = location.pathname === item.path || (item.path === '/admin' && location.pathname === '/admin')
    if (isActive) {
      return 'bg-primary text-white'
    }
    return textSub + ' ' + (isDark ? 'hover:bg-slate-700' : 'hover:bg-gray-100')
  }

  return (
    <div className={`min-h-screen ${bgMain} flex`}>
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 ${bgSidebar} border-r ${borderColor} transform transition-transform duration-200 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex flex-col h-full">
          <div className={`h-16 flex items-center justify-between px-4 border-b ${borderColor}`}>
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </div>
              <span className={`text-xl font-bold ${textMain}`}>Karevo</span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className={`lg:hidden p-2 ${textSub}`}>
              <X size={20} />
            </button>
          </div>

          <div className={`p-4 border-b ${borderColor}`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${isDark ? 'bg-primary/20' : 'bg-primary/10'} rounded-full flex items-center justify-center ${isDark ? 'text-teal-400' : 'text-primary'} font-semibold`}>
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-medium ${textMain} truncate`}>{userName}</p>
                <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${roleBadge.color}`}>
                  {roleBadge.label}
                </span>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <Link key={item.id} to={item.path} onClick={() => setSidebarOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${getNavLinkClass(item)}`}>
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
                {location.pathname === item.path && <ChevronRight size={16} className="ml-auto" />}
              </Link>
            ))}
            {userRole === 'patient' && onSOS && (
              <button 
                onClick={onSOS} 
                className={sosButtonClass}
              >
                <AlertTriangle size={20} />
                <span className="font-medium">SOS Emergency</span>
              </button>
            )}
          </nav>

          <div className={`p-4 border-t ${borderColor} space-y-2`}>
            <button onClick={logout} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${textSub} ${isDark ? 'hover:bg-slate-700' : 'hover:bg-gray-100'}`}>
              <LogOut size={20} />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-screen">
        <header className={`h-16 ${bgCard} border-b ${borderColor} flex items-center justify-between px-4 lg:px-8`}>
          <button onClick={() => setSidebarOpen(true)} className={`lg:hidden p-2 ${textMain}`}>
            <Menu size={24} />
          </button>
          <div className="flex-1 lg:flex-none" />
          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-slate-700 hover:bg-slate-600 text-amber-400' : 'bg-gray-100 hover:bg-gray-200 text-slate-600'}`} title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="hidden sm:block">
              <p className={`text-sm font-medium ${textMain}`}>{userName}</p>
              <p className={`text-xs ${textSub}`}>{user?.email}</p>
            </div>
            <button onClick={() => setProfileOpen(true)} className={`w-10 h-10 ${isDark ? 'bg-primary/20' : 'bg-primary/10'} rounded-full flex items-center justify-center ${isDark ? 'text-teal-400' : 'text-primary'} font-semibold hover:ring-2 hover:ring-primary transition-all`}>
              {userName.charAt(0).toUpperCase()}
            </button>
          </div>
        </header>

        <NotificationBar notifications={notifications} onDismiss={(id) => setNotifications(prev => prev.filter(n => n.id !== id))} onAction={handleNotificationAction} isDark={isDark} />

        <main className={`flex-1 p-4 lg:p-8 overflow-auto ${bgMain}`}>
          {children}
        </main>
      </div>

      <ProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} user={user} onSave={updateUser} />
    </div>
  )
}

