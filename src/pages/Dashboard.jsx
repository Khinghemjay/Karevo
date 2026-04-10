import { useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  Calendar, 
  Shield, 
  FileText, 
  Heart, 
  Activity, 
  Clock, 
  Check,
  Users,
  Stethoscope,
  TrendingUp,
  Sun,
  Moon,
  AlertTriangle
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import DashboardLayout from '../components/DashboardLayout'

// Patient Dashboard Content
function PatientDashboard({ onSOS }) {
  const { user } = useAuth()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  // Use actual user name instead of hardcoded "patient"
  const userName = user?.name || user?.user_metadata?.name || 'Olusegun'

  // Theme colors
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const bgMain = isDark ? 'bg-slate-900' : 'bg-gray-50'
  const bgInput = isDark ? 'bg-slate-700' : 'bg-gray-50'
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'
  const borderColor = isDark ? 'border-slate-700' : 'border-gray-200'

  const upcomingAppointment = {
    day: '18',
    month: 'Dec',
    title: 'General Checkup',
    doctor: 'Dr. Adesuwa Adeyemi',
    time: '10:00 AM'
  }

  const medicationReminders = [
    { time: '8:00 AM', drug: 'Lisinopril 10mg', status: 'taken' },
    { time: '8:00 PM', drug: 'Metformin 500mg', status: 'pending' }
  ]

  const quickActions = [
    { icon: Shield, label: 'Verify Drug', link: '/verify', color: isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-600' },
    { icon: Calendar, label: 'Book Visit', link: '/appointments', color: isDark ? 'bg-teal-900/30 text-teal-400' : 'bg-teal-100 text-primary' },
    { icon: Heart, label: 'SOS', action: onSOS, color: isDark ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-600', emergency: true },
    { icon: FileText, label: 'Records', link: '/ehr', color: isDark ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-accent' }
  ]

  return (
    <div className={`space-y-6 ${bgMain} p-4 lg:p-8 rounded-2xl`}>
      {/* Welcome Header */}
      <div>
        <h1 className={`text-2xl lg:text-3xl font-bold ${textMain}`}>Welcome back, {userName}!</h1>
        <p className={`${textSub} mt-1`}>Here's your health overview</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Upcoming Appointments */}
        <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
          <div className="flex justify-between items-center mb-4">
            <h3 className={`font-bold ${textMain}`}>Upcoming Appointments</h3>
            <Link to="/appointments" className="text-sm text-primary font-medium">View All</Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary rounded-lg flex flex-col items-center justify-center text-white">
              <span className="text-lg font-bold leading-none">{upcomingAppointment.day}</span>
              <span className="text-xs uppercase">{upcomingAppointment.month}</span>
            </div>
            <div>
              <h4 className={`font-semibold ${textMain}`}>{upcomingAppointment.title}</h4>
              <p className={`text-sm ${textSub}`}>{upcomingAppointment.doctor}</p>
              <p className="text-sm text-primary font-medium">{upcomingAppointment.time}</p>
            </div>
          </div>
        </div>

        {/* Health Score */}
        <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
          <h3 className={`font-bold ${textMain} mb-4`}>Health Score</h3>
          <div className="flex items-center justify-center">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <circle cx="50" cy="50" r="45" fill="none" stroke={isDark ? "#334155" : "#E2E8F0"} strokeWidth="8" />
                <circle 
                  cx="50" cy="50" r="45" 
                  fill="none" 
                  stroke="#0D9488" 
                  strokeWidth="8" 
                  strokeDasharray="283" 
                  strokeDashoffset="70" 
                  transform="rotate(-90 50 50)" 
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-primary">85</span>
            </div>
          </div>
          <p className={`text-center ${textSub} mt-2`}>Great health! Keep it up.</p>
        </div>

        {/* Quick Actions */}
        <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
          <h3 className={`font-bold ${textMain} mb-4`}>Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, index) => (
              action.link ? (
                <Link 
                  key={index}
                  to={action.link}
                  className={`flex flex-col items-center gap-2 p-4 ${bgInput} rounded-xl hover:opacity-80 transition-opacity`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${action.color}`}>
                    <action.icon size={24} />
                  </div>
                  <span className={`text-sm font-medium ${textMain}`}>{action.label}</span>
                </Link>
              ) : (
                <button 
                  key={index}
                  onClick={action.action}
                  className={`flex flex-col items-center gap-2 p-4 ${bgInput} rounded-xl hover:opacity-80 transition-opacity`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${action.color}`}>
                    <action.icon size={24} />
                  </div>
                  <span className={`text-sm font-medium ${action.emergency ? 'text-red-400' : textMain}`}>{action.label}</span>
                </button>
              )
            ))}
          </div>
        </div>

        {/* Medication Reminders */}
        <div className={`md:col-span-2 lg:col-span-3 ${bgCard} rounded-2xl p-6 border ${borderColor}`}>
          <h3 className={`font-bold ${textMain} mb-4`}>Medication Reminders</h3>
          <div className="space-y-3">
            {medicationReminders.map((reminder, index) => (
              <div key={index} className={`flex items-center gap-4 p-4 ${bgInput} rounded-lg`}>
                <div className="flex items-center gap-2 text-primary font-mono text-sm min-w-[80px]">
                  <Clock size={14} />
                  {reminder.time}
                </div>
                <div className={`flex-1 font-medium ${textMain}`}>{reminder.drug}</div>
                {reminder.status === 'taken' ? (
                  <span className="flex items-center gap-1 text-green-400 text-sm font-medium">
                    <Check size={16} /> Taken
                  </span>
                ) : (
                  <button className={`px-4 py-2 border-2 border-primary text-primary rounded-lg text-sm font-medium hover:bg-primary hover:text-white transition-colors`}>
                    Mark Taken
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Health Tips */}
        <div className="md:col-span-2 lg:col-span-3 bg-gradient-to-r from-primary to-primary-dark rounded-2xl p-6 text-white">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Activity size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-2">Health Tip of the Day</h3>
              <p className="text-white/80">
                Stay hydrated! Drinking enough water helps maintain your body temperature, 
                transports nutrients, and flushes out toxins. Aim for 8 glasses a day.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Provider Dashboard Content
function ProviderDashboard() {
  const { user } = useAuth()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const userName = user?.name || user?.user_metadata?.name || 'Doctor'

  // Theme colors
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const bgMain = isDark ? 'bg-slate-900' : 'bg-gray-50'
  const bgInput = isDark ? 'bg-slate-700' : 'bg-gray-50'
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'
  const borderColor = isDark ? 'border-slate-700' : 'border-gray-200'

  const stats = [
    { label: 'Today\'s Appointments', value: '8', icon: Calendar, color: isDark ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-600' },
    { label: 'Total Patients', value: '156', icon: Users, color: isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-600' },
    { label: 'Pending Reviews', value: '12', icon: FileText, color: isDark ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-600' },
    { label: 'This Week', value: '42', icon: TrendingUp, color: isDark ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-600' },
  ]

  const upcomingPatients = [
    { name: 'John Doe', time: '9:00 AM', type: 'General Checkup' },
    { name: 'Sarah Smith', time: '10:30 AM', type: 'Follow-up' },
    { name: 'Michael Brown', time: '11:00 AM', type: 'Consultation' },
  ]

  return (
    <div className={`space-y-6 ${bgMain} p-4 lg:p-8 rounded-2xl`}>
      {/* Welcome Header */}
      <div>
        <h1 className={`text-2xl lg:text-3xl font-bold ${textMain}`}>Good morning, {userName}!</h1>
        <p className={`${textSub} mt-1`}>You have 8 appointments scheduled for today</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
            <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
              <stat.icon size={24} />
            </div>
            <div className={`text-2xl font-bold ${textMain}`}>{stat.value}</div>
            <div className={`text-sm ${textSub}`}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
          <div className="flex justify-between items-center mb-4">
            <h3 className={`font-bold ${textMain}`}>Today's Schedule</h3>
            <Link to="/appointments" className="text-sm text-primary font-medium">View All</Link>
          </div>
          <div className="space-y-3">
            {upcomingPatients.map((patient, index) => (
              <div key={index} className={`flex items-center gap-4 p-3 ${bgInput} rounded-lg`}>
                <div className={`w-10 h-10 ${isDark ? 'bg-primary/20' : 'bg-primary/10'} rounded-full flex items-center justify-center text-primary font-semibold`}>
                  {patient.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${textMain}`}>{patient.name}</p>
                  <p className={`text-sm ${textSub}`}>{patient.type}</p>
                </div>
                <span className={`text-sm font-medium ${textSub}`}>{patient.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className={`${bgCard} rounded-2xl p-6 border ${borderColor}`}>
          <h3 className={`font-bold ${textMain} mb-4`}>Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link 
              to="/appointments"
              className={`flex flex-col items-center gap-2 p-4 ${bgInput} rounded-xl hover:opacity-80 transition-opacity`}
            >
              <Calendar size={24} className={isDark ? 'text-blue-400' : 'text-blue-600'} />
              <span className={`text-sm font-medium ${textMain}`}>Schedule</span>
            </Link>
            <Link 
              to="/ehr"
              className={`flex flex-col items-center gap-2 p-4 ${bgInput} rounded-xl hover:opacity-80 transition-opacity`}
            >
              <FileText size={24} className={isDark ? 'text-purple-400' : 'text-purple-600'} />
              <span className={`text-sm font-medium ${textMain}`}>EHR</span>
            </Link>
            <Link 
              to="/assistant"
              className={`flex flex-col items-center gap-2 p-4 ${bgInput} rounded-xl hover:opacity-80 transition-opacity`}
            >
              <Activity size={24} className={isDark ? 'text-green-400' : 'text-green-600'} />
              <span className={`text-sm font-medium ${textMain}`}>AI Assist</span>
            </Link>
            <Link 
              to="/verify"
              className={`flex flex-col items-center gap-2 p-4 ${bgInput} rounded-xl hover:opacity-80 transition-opacity`}
            >
              <Shield size={24} className={isDark ? 'text-teal-400' : 'text-teal-600'} />
              <span className={`text-sm font-medium ${textMain}`}>Verify Drug</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

// Main Dashboard Component
export default function Dashboard({ onSOS }) {
  const { user } = useAuth()
  const userRole = user?.role || 'patient'

  return (
    <DashboardLayout showSOS={true} onSOS={onSOS}>
      {userRole === 'doctor' ? (
        <ProviderDashboard />
      ) : (
        <PatientDashboard onSOS={onSOS} />
      )}
    </DashboardLayout>
  )
}

