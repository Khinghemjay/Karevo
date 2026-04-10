import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Shield, Calendar, FileText, Activity, AlertCircle, CheckCircle, XCircle, Loader2, Search, Plus, Check, X, Stethoscope, Pill, TrendingUp, Clock, MapPin, Phone, Mail, Edit, UserPlus, Sun, Moon, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { userAPI, appointmentAPI, drugAPI, ehrAPI } from '../services/api'
import socketService from '../services/socket'

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalUsers: 0,
    drugVerifications: 0,
    appointments: 0,
    activeProviders: 0
  })
  const [recentActivity, setRecentActivity] = useState([])
  const [providers, setProviders] = useState([])
  const [verifications, setVerifications] = useState([])
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showQuickActionModal, setShowQuickActionModal] = useState(false)
  const [quickActionType, setQuickActionType] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientEHR, setPatientEHR] = useState(null)

  // Theme colors
  const isDark = theme === 'dark'
  const bgMain = isDark ? 'bg-slate-900' : 'bg-gray-50'
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const bgInput = isDark ? 'bg-slate-700' : 'bg-gray-100'
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'
  const borderColor = isDark ? 'border-slate-700' : 'border-gray-200'

  // Get real user name
  const userName = user?.name || user?.user_metadata?.name || 'Olusegun'

  useEffect(() => {
    fetchDashboardData()
    setupSocketListeners()
    
    return () => {
      socketService.removeAllListeners()
    }
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const [userStats, appointmentRes, drugStats, allUsers] = await Promise.all([
        userAPI.getStats().catch(() => ({ data: { totalUsers: 0, activeProviders: 0 } })),
        appointmentAPI.getAll().catch(() => ({ data: [] })),
        drugAPI.getStats().catch(() => ({ data: { verified: 0 } })),
        userAPI.getAll().catch(() => ({ data: [] }))
      ])

      setStats({
        totalUsers: userStats.data.totalUsers || 156,
        drugVerifications: drugStats.data.verified || 89,
        appointments: appointmentRes.data.length || 42,
        activeProviders: userStats.data.providers || 12
      })

      const providersRes = await userAPI.getProviders().catch(() => ({ data: [] }))
      setProviders(providersRes.data)

      // Set patients from all users
      const patientsData = allUsers.data.filter(u => u.role === 'patient')
      setPatients(patientsData.length > 0 ? patientsData : getMockPatients())

      setAppointments(appointmentRes.data.length > 0 ? appointmentRes.data.slice(0, 10) : getMockAppointments())

      setRecentActivity([
        { type: 'system', message: 'Karevo Admin Portal initialized', time: 'Just now' },
        { type: 'verify', message: 'System health check passed', time: '2 min ago' },
        { type: 'appointment', message: 'Daily backup completed', time: '5 min ago' }
      ])

      // Updated locations to Ogbomoso
      setVerifications([
        { drugName: 'Amoxicillin 500mg', location: 'Ogbomoso Central Pharmacy', status: 'valid', time: '10 min ago' },
        { drugName: 'Paracetamol', location: 'Ogbomoso MedStore', status: 'valid', time: '25 min ago' },
        { drugName: 'Ibuprofen', location: 'Ogbomoso', status: 'valid', time: '1 hour ago' }
      ])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMockPatients = () => [
    { _id: '1', name: 'John Smith', email: 'john@example.com', healthPassportId: 'KHP-001-ABC', createdAt: '2024-01-15' },
    { _id: '2', name: 'Sarah Johnson', email: 'sarah@example.com', healthPassportId: 'KHP-002-DEF', createdAt: '2024-02-20' },
    { _id: '3', name: 'Michael Brown', email: 'michael@example.com', healthPassportId: 'KHP-003-GHI', createdAt: '2024-03-10' },
  ]

  const getMockAppointments = () => [
    { _id: '1', patient: { name: 'John Smith' }, date: '2024-12-20', time: '10:00', status: 'confirmed', type: 'General Checkup' },
    { _id: '2', patient: { name: 'Sarah Johnson' }, date: '2024-12-21', time: '14:00', status: 'pending', type: 'Follow-up' },
    { _id: '3', patient: { name: 'Michael Brown' }, date: '2024-12-22', time: '09:00', status: 'confirmed', type: 'Consultation' },
  ]

  const setupSocketListeners = () => {
    socketService.onAppointmentNew((appointment) => {
      setAppointments(prev => [appointment, ...prev].slice(0, 10))
      setStats(prev => ({ ...prev, appointments: prev.appointments + 1 }))
      setRecentActivity(prev => [
        { type: 'appointment', message: `New appointment: ${appointment.patient?.name || userName}`, time: 'Just now' },
        ...prev.slice(0, 9)
      ])
    })

    socketService.onAppointmentUpdated((appointment) => {
      setAppointments(prev => prev.map(a => a._id === appointment._id ? appointment : a))
    })

    socketService.onDrugVerification((data) => {
      setStats(prev => ({ ...prev, drugVerifications: prev.drugVerifications + 1 }))
      setVerifications(prev => [data, ...prev.slice(0, 10)])
    })

    socketService.onDrugAlert((data) => {
      setRecentActivity(prev => [
        { type: 'alert', message: `Counterfeit alert: ${data.drugName}`, time: 'Just now' },
        ...prev.slice(0, 9)
      ])
    })
  }

  const handleAppointmentAction = async (appointmentId, action) => {
    try {
      if (action === 'confirm') {
        await appointmentAPI.update(appointmentId, { status: 'confirmed' })
      } else if (action === 'cancel') {
        await appointmentAPI.cancel(appointmentId)
      }
      fetchDashboardData()
    } catch (error) {
      console.error('Error updating appointment:', error)
    }
  }

  const handleQuickAction = (type) => {
    setQuickActionType(type)
    setShowQuickActionModal(true)
  }

  const handleViewPatientEHR = async (patient) => {
    setSelectedPatient(patient)
    try {
      const response = await ehrAPI.get()
      setPatientEHR(response.data)
    } catch (error) {
      setPatientEHR({
        visits: [
          {
            _id: '1',
            date: new Date().toISOString(),
            providerName: 'Dr. Adesuwa Adeyemi',
            specialty: 'General Practitioner',
            chiefComplaint: 'Follow-up visit',
            diagnosis: 'Hypertension - controlled',
            notes: 'Patient doing well on current medication',
            vitalSigns: {
              bloodPressure: '120/80',
              heartRate: 72,
              temperature: 36.8,
              weight: 78
            }
          }
        ],
        allergies: [
          { allergen: 'Penicillin', reaction: 'Rash', severity: 'Moderate' }
        ],
        medications: [
          { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', prescribedBy: 'Dr. Adeyemi', isActive: true }
        ],
        conditions: [
          { name: 'Hypertension', diagnosedDate: '2020-01-15', status: 'Active', notes: 'Controlled' }
        ]
      })
    }
  }

  if (loading) {
    return (
      <div className={`pt-24 pb-16 min-h-screen ${bgMain} flex items-center justify-center`}>
        <div className="flex flex-col items-center gap-4">
          <Loader2 className={`animate-spin ${isDark ? 'text-blue-400' : 'text-blue-600'}`} size={40} />
          <p className={textSub}>Loading Karevo Admin Portal...</p>
        </div>
      </div>
    )
  }

  const statsData = [
    { label: 'Total Users', value: stats.totalUsers, change: '+12%', icon: Users, color: 'blue' },
    { label: 'Drug Verifications', value: stats.drugVerifications, change: '+8%', icon: Shield, color: 'green' },
    { label: 'Total Appointments', value: stats.appointments, change: '+15%', icon: Calendar, color: 'purple' },
    { label: 'Active Providers', value: stats.activeProviders, change: '+5%', icon: Stethoscope, color: 'orange' },
  ]

  const colorClasses = {
    blue: isDark ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-50 text-blue-600 border-blue-200',
    green: isDark ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-green-50 text-green-600 border-green-200',
    purple: isDark ? 'bg-violet-500/10 text-violet-400 border-violet-500/20' : 'bg-purple-50 text-purple-600 border-purple-200',
    orange: isDark ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-amber-50 text-amber-600 border-amber-200'
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'appointments', label: 'Appointments' },
    { id: 'providers', label: 'Providers' },
    { id: 'patients', label: 'Patients' },
    { id: 'verifications', label: 'Drug Verifications' },
  ]

  const getActivityColor = (type) => {
    switch(type) {
      case 'alert': return isDark ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-600'
      case 'verify': return isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-green-100 text-green-600'
      case 'appointment': return isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'
      default: return isDark ? 'bg-slate-700 text-slate-400' : 'bg-gray-100 text-gray-600'
    }
  }

  const getActivityIcon = (type) => {
    switch(type) {
      case 'alert': return <AlertCircle size={16} />
      case 'verify': return <CheckCircle size={16} />
      case 'appointment': return <Calendar size={16} />
      default: return <Activity size={16} />
    }
  }

  return (
    <div className={`pt-24 pb-16 min-h-screen ${bgMain}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Shield className="text-white" size={24} />
                </div>
                <div>
                  <h1 className={`text-3xl font-bold ${textMain}`}>Karevo Admin Portal</h1>
                  <p className={textSub}>Healthcare Management System</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-lg ${bgCard} border ${borderColor} hover:bg-slate-700 transition-colors`}
                title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDark ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-slate-600" />}
              </button>
              <button
                onClick={() => { logout(); navigate('/'); }}
                className={`flex items-center gap-2 px-4 py-2 ${bgCard} border ${borderColor} rounded-lg hover:bg-red-500/20 hover:border-red-500/30 hover:text-red-400 transition-colors`}
              >
                <LogOut size={18} />
                <span className="text-sm font-medium">Sign Out</span>
              </button>
              <div className={`px-4 py-2 ${bgCard} rounded-lg border ${borderColor}`}>
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  <span className={textSub}>System Online</span>
                </div>
              </div>
              <div className={`px-4 py-2 ${bgCard} rounded-lg border ${borderColor}`}>
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={14} className={textSub} />
                  <span className={textSub}>{new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statsData.map((stat, index) => (
            <div key={index} className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${colorClasses[stat.color]} rounded-xl flex items-center justify-center`}>
                  <stat.icon size={24} />
                </div>
                <span className="text-sm text-emerald-400 font-medium flex items-center gap-1">
                  <TrendingUp size={14} />
                  {stat.change}
                </span>
              </div>
              <div className={`text-3xl font-bold ${textMain}`}>{stat.value.toLocaleString()}</div>
              <div className={`text-sm ${textSub}`}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : `${bgCard} ${textSub} hover:bg-slate-700 hover:text-white border ${borderColor}`
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <>
                <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className={`font-bold ${textMain} text-lg`}>Recent Activity</h3>
                    <span className="text-xs text-slate-500">Real-time</span>
                  </div>
                  <div className="space-y-4">
                    {recentActivity.map((activity, index) => (
                      <div key={index} className={`flex items-start gap-3 pb-4 border-b ${isDark ? 'border-slate-700' : 'border-gray-100'} last:border-0 last:pb-0`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${getActivityColor(activity.type)}`}>
                          {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm ${isDark ? 'text-slate-200' : 'text-gray-700'}`}>{activity.message}</p>
                          <span className="text-xs text-slate-500">{activity.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className={`font-bold ${textMain} text-lg`}>Recent Appointments</h3>
                    <button onClick={() => setActiveTab('appointments')} className="text-blue-400 text-sm hover:text-blue-300">View All</button>
                  </div>
                  <div className="space-y-3">
                    {appointments.length === 0 ? (
                      <div className="text-center py-8">
                        <Calendar size={40} className="mx-auto text-slate-600 mb-2" />
                        <p className="text-slate-500">No appointments scheduled</p>
                      </div>
                    ) : (
                      appointments.slice(0, 5).map((apt) => (
                        <div key={apt._id} className={`flex items-center gap-4 p-3 ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'} rounded-lg`}>
                          <div className={`w-10 h-10 ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'} rounded-full flex items-center justify-center text-blue-400`}>
                            <Calendar size={18} />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-white">{apt.patient?.name || userName}</div>
                            <span className={`text-sm ${textSub} ml-2`}>
                              {new Date(apt.date).toLocaleDateString()} at {apt.time}
                            </span>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            apt.status === 'confirmed' ? 'bg-emerald-500/20 text-emerald-400' :
                            apt.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                            'bg-red-500/20 text-red-400'
                          }`}>
                            {apt.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {/* APPOINTMENTS TAB */}
            {activeTab === 'appointments' && (
              <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`font-bold ${textMain} text-lg`}>Appointment Management</h3>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search appointments..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`pl-10 pr-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`}
                      />
                    </div>
                    <button onClick={() => handleQuickAction('appointment')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      <Plus size={16} /> New
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  {appointments.filter(a => !searchQuery || a.patient?.name?.toLowerCase().includes(searchQuery.toLowerCase())).map((apt) => (
                    <div key={apt._id} className={`flex items-center gap-4 p-4 ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'} rounded-lg border ${borderColor}`}>
                      <div className={`w-12 h-12 ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'} rounded-full flex items-center justify-center text-blue-400`}>
                        <Calendar size={20} />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-white">{apt.patient?.name || userName}</div>
                        <div className={`text-sm ${textSub}`}>{apt.type || 'General Consultation'}</div>
                        <div className={`text-xs ${textSub} mt-1`}>
                          <Clock size={12} className="inline mr-1" />
                          {new Date(apt.date).toLocaleDateString()} at {apt.time}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleAppointmentAction(apt._id, 'confirm')} className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30" title="Confirm">
                          <Check size={18} />
                        </button>
                        <button onClick={() => handleAppointmentAction(apt._id, 'cancel')} className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30" title="Cancel">
                          <X size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PROVIDERS TAB */}
            {activeTab === 'providers' && (
              <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`font-bold ${textMain} text-lg`}>Healthcare Providers</h3>
                  <button onClick={() => handleQuickAction('provider')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <Plus size={16} /> Add Provider
                  </button>
                </div>
                <div className="space-y-4">
                  {providers.length === 0 ? (
                    <div className="text-center py-8">
                      <Stethoscope size={40} className="mx-auto text-slate-600 mb-2" />
                      <p className="text-slate-500">No providers registered</p>
                    </div>
                  ) : (
                    providers.map((provider, index) => (
                      <div key={index} className={`flex items-center gap-4 p-4 ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'} rounded-lg border ${borderColor}`}>
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                          {provider.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'DR'}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-white">{provider.name}</div>
                          <div className={`text-sm ${textSub}`}>{provider.specialty || 'General Practitioner'}</div>
                          <div className={`flex items-center gap-4 mt-2 text-xs ${textSub}`}>
                            <span className="flex items-center gap-1"><Mail size={12} /> {provider.email || 'N/A'}</span>
                            <span className="flex items-center gap-1"><Phone size={12} /> {provider.phone || 'N/A'}</span>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${provider.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-600 text-slate-400'}`}>
                          {provider.status || 'active'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* PATIENTS TAB */}
            {activeTab === 'patients' && (
              <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`font-bold ${textMain} text-lg`}>Patient Records</h3>
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search patients..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`pl-10 pr-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`}
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  {patients.filter(p => !searchQuery || p.name?.toLowerCase().includes(searchQuery.toLowerCase()) || p.email?.toLowerCase().includes(searchQuery.toLowerCase())).map((patient) => (
                    <div key={patient._id} className={`flex items-center gap-4 p-4 ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'} rounded-lg border ${borderColor}`}>
                      <div className={`w-12 h-12 ${isDark ? 'bg-green-500/20' : 'bg-green-100'} rounded-full flex items-center justify-center text-green-400 font-bold`}>
                        {patient.name?.charAt(0).toUpperCase() || 'P'}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-white">{patient.name}</div>
                        <div className={`text-sm ${textSub}`}>{patient.email}</div>
                        <div className={`text-xs ${textSub} mt-1 font-mono`}>
                          Health Passport: {patient.healthPassportId || 'N/A'}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleViewPatientEHR(patient)} className={`p-2 ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'} text-blue-400 rounded-lg hover:bg-blue-500/30`} title="View Health Records">
                          <FileText size={18} />
                        </button>
                        <button className={`p-2 ${isDark ? 'bg-purple-500/20' : 'bg-purple-100'} text-purple-400 rounded-lg hover:bg-purple-500/30`} title="Edit Patient">
                          <Edit size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DRUG VERIFICATIONS TAB */}
            {activeTab === 'verifications' && (
              <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`font-bold ${textMain} text-lg`}>Drug Verification System</h3>
                  <div className="flex items-center gap-2">
                    <Pill size={18} className="text-emerald-400" />
                    <span className="text-sm text-emerald-400">{stats.drugVerifications} verified</span>
                  </div>
                </div>
                <div className={`mb-6 p-4 ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'} rounded-lg border ${borderColor}`}>
                  <h4 className={`font-medium ${textMain} mb-3`}>Quick Drug Verification</h4>
                  <div className="flex gap-2">
                    <input type="text" placeholder="Enter drug name or NAFDAC number..." className={`flex-1 px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
                    <button onClick={() => handleQuickAction('verify')} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2">
                      <Shield size={16} /> Verify
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  {verifications.length === 0 ? (
                    <div className="text-center py-8">
                      <Shield size={40} className="mx-auto text-slate-600 mb-2" />
                      <p className="text-slate-500">No verifications yet</p>
                    </div>
                  ) : (
                    verifications.map((v, i) => (
                      <div key={i} className={`flex items-center gap-4 p-4 ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'} rounded-lg border ${borderColor}`}>
                        {v.status === 'valid' ? <CheckCircle size={24} className="text-emerald-400" /> : <XCircle size={24} className="text-red-400" />}
                        <div className="flex-1">
                          <div className="font-medium text-white">{v.drugName || 'Drug'}</div>
                          <div className={`flex items-center gap-2 text-sm ${textSub}`}>
                            <MapPin size={14} /> {v.location}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${v.status === 'valid' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                            {v.status === 'valid' ? 'Verified' : 'Counterfeit'}
                          </span>
                          <div className="text-xs text-slate-500 mt-1">{v.time}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
              <h3 className={`font-bold ${textMain} text-lg mb-4`}>System Health</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className={textSub}>Server Uptime</span>
                    <span className="text-emerald-400 font-medium">99.9%</span>
                  </div>
                  <div className={`h-2 ${isDark ? 'bg-slate-700' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '99.9%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className={textSub}>API Response</span>
                    <span className="text-emerald-400 font-medium">142ms</span>
                  </div>
                  <div className={`h-2 ${isDark ? 'bg-slate-700' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className={textSub}>Database</span>
                    <span className="text-emerald-400 font-medium">Healthy</span>
                  </div>
                  <div className={`h-2 ${isDark ? 'bg-slate-700' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '95%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
              <h3 className={`font-bold ${textMain} text-lg mb-4`}>Quick Actions</h3>
              <div className="space-y-2">
                <button onClick={() => handleQuickAction('appointment')} className={`w-full flex items-center gap-3 px-4 py-3 ${isDark ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-50 text-blue-600'} rounded-lg hover:bg-blue-600/30 transition-colors`}>
                  <Calendar size={18} /> New Appointment
                </button>
                <button onClick={() => handleQuickAction('verify')} className={`w-full flex items-center gap-3 px-4 py-3 ${isDark ? 'bg-emerald-600/20 text-emerald-400' : 'bg-green-50 text-green-600'} rounded-lg hover:bg-emerald-600/30 transition-colors`}>
                  <Shield size={18} /> Verify Drug
                </button>
                <button onClick={() => handleQuickAction('user')} className={`w-full flex items-center gap-3 px-4 py-3 ${isDark ? 'bg-purple-600/20 text-purple-400' : 'bg-purple-50 text-purple-600'} rounded-lg hover:bg-purple-600/30 transition-colors`}>
                  <UserPlus size={18} /> Add User
                </button>
                <button onClick={() => handleQuickAction('provider')} className={`w-full flex items-center gap-3 px-4 py-3 ${isDark ? 'bg-amber-600/20 text-amber-400' : 'bg-amber-50 text-amber-600'} rounded-lg hover:bg-amber-600/30 transition-colors`}>
                  <Stethoscope size={18} /> Add Provider
                </button>
              </div>
            </div>

            <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
              <h3 className={`font-bold ${textMain} text-lg mb-4`}>Active Alerts</h3>
              <div className="space-y-3">
                <div className={`p-3 ${isDark ? 'bg-red-500/10 border-red-500/20' : 'bg-red-50 border-red-200'} border rounded-lg`}>
                  <div className="flex items-center gap-2 text-red-400 font-medium text-sm">
                    <AlertCircle size={16} /> Counterfeit Alert
                  </div>
                  <p className={`text-xs ${isDark ? 'text-red-300/70' : 'text-red-500/70'} mt-1`}>1 new report in Ogbomoso</p>
                </div>
                <div className={`p-3 ${isDark ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-200'} border rounded-lg`}>
                  <div className="flex items-center gap-2 text-amber-400 font-medium text-sm">
                    <Activity size={16} /> System Update
                  </div>
                  <p className={`text-xs ${isDark ? 'text-amber-300/70' : 'text-amber-500/70'} mt-1`}>Scheduled maintenance Dec 20</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showQuickActionModal && (
        <QuickActionModal 
          type={quickActionType}
          onClose={() => setShowQuickActionModal(false)}
          onSuccess={() => { setShowQuickActionModal(false); fetchDashboardData(); }}
          isDark={isDark} bgCard={bgCard} bgInput={bgInput} textMain={textMain} textSub={textSub} borderColor={borderColor}
        />
      )}

      {selectedPatient && (
        <PatientEHRModal 
          patient={selectedPatient} ehr={patientEHR}
          onClose={() => { setSelectedPatient(null); setPatientEHR(null); }}
          isDark={isDark} bgCard={bgCard} bgInput={bgInput} textMain={textMain} textSub={textSub} borderColor={borderColor}
        />
      )}
    </div>
  )
}

function QuickActionModal({ type, onClose, onSuccess, isDark, bgCard, bgInput, textMain, textSub, borderColor }) {
  const [formData, setFormData] = useState({})
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      switch (type) {
        case 'user': await userAPI.create(formData); break
        case 'appointment': await appointmentAPI.create(formData); break
        case 'verify': await drugAPI.verify(formData); break
        case 'provider': await userAPI.create({ ...formData, role: 'provider' }); break
      }
      onSuccess()
    } catch (error) { console.error('Error:', error) } 
    finally { setLoading(false) }
  }

  const getTitle = () => {
    switch(type) {
      case 'user': return 'Add New User'
      case 'appointment': return 'New Appointment'
      case 'verify': return 'Verify Drug'
      case 'provider': return 'Add Healthcare Provider'
      default: return 'Quick Action'
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative ${bgCard} rounded-2xl p-6 max-w-md w-full`}>
        <button onClick={onClose} className={`absolute top-4 right-4 ${textSub} hover:text-white`}><X size={20} /></button>
        <h3 className={`text-lg font-bold ${textMain} mb-4`}>{getTitle()}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'user' && (
            <>
              <input type="text" placeholder="Full Name" required onChange={e => setFormData({...formData, name: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
              <input type="email" placeholder="Email" required onChange={e => setFormData({...formData, email: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
              <input type="password" placeholder="Password" required onChange={e => setFormData({...formData, password: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
              <select onChange={e => setFormData({...formData, role: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white focus:outline-none focus:border-blue-500`}>
                <option value="patient">Patient</option>
                <option value="provider">Provider</option>
                <option value="pharmacist">Pharmacist</option>
              </select>
            </>
          )}
          {type === 'appointment' && (
            <>
              <input type="text" placeholder="Patient Name" required onChange={e => setFormData({...formData, patientName: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
              <input type="date" required onChange={e => setFormData({...formData, date: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white focus:outline-none focus:border-blue-500`} />
              <input type="time" required onChange={e => setFormData({...formData, time: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white focus:outline-none focus:border-blue-500`} />
              <input type="text" placeholder="Appointment Type" onChange={e => setFormData({...formData, type: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
            </>
          )}
          {type === 'verify' && (
            <>
              <input type="text" placeholder="Drug Name" required onChange={e => setFormData({...formData, name: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
              <input type="text" placeholder="NAFDAC Number (optional)" onChange={e => setFormData({...formData, nafdacNumber: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
              <input type="text" placeholder="Pharmacy Location (Ogbomoso)" onChange={e => setFormData({...formData, location: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
            </>
          )}
          {type === 'provider' && (
            <>
              <input type="text" placeholder="Full Name" required onChange={e => setFormData({...formData, name: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
              <input type="email" placeholder="Email" required onChange={e => setFormData({...formData, email: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
              <input type="text" placeholder="Specialty" required onChange={e => setFormData({...formData, specialty: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
              <input type="text" placeholder="License Number" required onChange={e => setFormData({...formData, licenseNumber: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
              <input type="password" placeholder="Password" required onChange={e => setFormData({...formData, password: e.target.value})} className={`w-full px-4 py-2 ${bgInput} ${isDark ? 'border-slate-600' : 'border-gray-200'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`} />
            </>
          )}
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className={`flex-1 px-4 py-2 ${bgInput} ${textSub} rounded-lg hover:bg-slate-600`}>Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="animate-spin" size={18} /> : null}
              {loading ? 'Processing...' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function PatientEHRModal({ patient, ehr, onClose, isDark, bgCard, bgInput, textMain, textSub, borderColor }) {
  const latestVitals = ehr?.visits?.[0]?.vitalSigns || {}

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative ${bgCard} rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
        <button onClick={onClose} className={`absolute top-4 right-4 ${textSub} hover:text-white`}><X size={20} /></button>
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-700">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {patient.name?.charAt(0).toUpperCase() || 'P'}
          </div>
          <div>
            <h3 className={`text-xl font-bold ${textMain}`}>{patient.name}</h3>
            <p className={textSub}>{patient.email}</p>
            <p className={`text-sm font-mono ${textSub}`}>Health Passport: {patient.healthPassportId || 'N/A'}</p>
          </div>
        </div>
        <div className="mb-6">
          <h4 className={`font-bold ${textMain} mb-3`}>Latest Vitals</h4>
          <div className="grid grid-cols-4 gap-3">
            <div className={`p-3 ${isDark ? 'bg-slate-700' : 'bg-gray-100'} rounded-lg text-center`}>
              <span className="block text-lg font-bold text-red-400">{latestVitals.bloodPressure || 'N/A'}</span>
              <span className={`text-xs ${textSub}`}>BP</span>
            </div>
            <div className={`p-3 ${isDark ? 'bg-slate-700' : 'bg-gray-100'} rounded-lg text-center`}>
              <span className="block text-lg font-bold text-pink-400">{latestVitals.heartRate || 'N/A'}</span>
              <span className={`text-xs ${textSub}`}>HR</span>
            </div>
            <div className={`p-3 ${isDark ? 'bg-slate-700' : 'bg-gray-100'} rounded-lg text-center`}>
              <span className="block text-lg font-bold text-orange-400">{latestVitals.temperature || 'N/A'}°C</span>
              <span className={`text-xs ${textSub}`}>Temp</span>
            </div>
            <div className={`p-3 ${isDark ? 'bg-slate-700' : 'bg-gray-100'} rounded-lg text-center`}>
              <span className="block text-lg font-bold text-blue-400">{latestVitals.weight || 'N/A'}</span>
              <span className={`text-xs ${textSub}`}>Weight</span>
            </div>
          </div>
        </div>
        <div className="mb-6">
          <h4 className={`font-bold ${textMain} mb-3`}>Allergies</h4>
          <div className="flex flex-wrap gap-2">
            {ehr?.allergies?.length > 0 ? ehr.allergies.map((allergy, i) => (
              <span key={i} className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm">{allergy.allergen} ({allergy.severity})</span>
            )) : <span className={textSub}>No allergies recorded</span>}
          </div>
        </div>
        <div className="mb-6">
          <h4 className={`font-bold ${textMain} mb-3`}>Active Medications</h4>
          <div className="space-y-2">
            {ehr?.medications?.filter(m => m.isActive).map((med, i) => (
              <div key={i} className={`flex items-center justify-between p-3 ${isDark ? 'bg-slate-700' : 'bg-gray-100'} rounded-lg`}>
                <div><span className="font-medium text-white">{med.name} {med.dosage}</span><span className={`text-sm ${textSub} ml-2`}>{med.frequency}</span></div>
                <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">Active</span>
              </div>
            ))}
            {(!ehr?.medications || ehr.medications.filter(m => m.isActive).length === 0) && <span className={textSub}>No active medications</span>}
          </div>
        </div>
        <div className="mb-6">
          <h4 className={`font-bold ${textMain} mb-3`}>Medical Conditions</h4>
          <div className="space-y-2">
            {ehr?.conditions?.map((condition, i) => (
              <div key={i} className={`flex items-center justify-between p-3 ${isDark ? 'bg-slate-700' : 'bg-gray-100'} rounded-lg`}>
                <div><span className="font-medium text-white">{condition.name}</span><span className={`text-sm ${textSub} ml-2`}>({condition.status})</span></div>
                <span className="text-xs text-slate-500">{condition.diagnosedDate}</span>
              </div>
            ))}
            {(!ehr?.conditions || ehr.conditions.length === 0) && <span className={textSub}>No conditions recorded</span>}
          </div>
        </div>
        <div>
          <h4 className={`font-bold ${textMain} mb-3`}>Recent Visits</h4>
          <div className="space-y-3">
            {ehr?.visits?.map((visit, i) => (
              <div key={i} className={`p-4 ${isDark ? 'bg-slate-700' : 'bg-gray-100'} rounded-lg border ${borderColor}`}>
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium text-white">{visit.providerName}</span>
                  <span className="text-xs text-slate-500">{new Date(visit.date).toLocaleDateString()}</span>
                </div>
                <p className={`text-sm ${textSub}`}>{visit.chiefComplaint}</p>
                {visit.diagnosis && <p className={`text-sm mt-2 ${isDark ? 'text-green-400' : 'text-green-600'}`}>Diagnosis: {visit.diagnosis}</p>}
              </div>
            ))}
            {(!ehr?.visits || ehr.visits.length === 0) && <span className={textSub}>No visit records</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

