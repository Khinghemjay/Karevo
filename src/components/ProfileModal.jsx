import { useState } from 'react'
import { X, User, Mail, Phone, Shield, Save, Loader2 } from 'lucide-react'

export default function ProfileModal({ isOpen, onClose, user, onSave }) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || user?.user_metadata?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    specialty: user?.specialty || '',
  })

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await onSave(formData)
      onClose()
    } catch (error) {
      console.error('Error saving profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const isDark = document.documentElement.classList.contains('dark')
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const bgInput = isDark ? 'bg-slate-700' : 'bg-gray-100'
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'
  const borderColor = isDark ? 'border-slate-600' : 'border-gray-200'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative ${bgCard} rounded-2xl p-6 max-w-md w-full shadow-xl`}>
        {/* Close button */}
        <button 
          onClick={onClose}
className={`absolute top-4 right-4 p-2 rounded-lg ${textSub} ${isDark ? 'hover:bg-slate-700' : 'hover:bg-gray-100'}`}
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className={`w-16 h-16 ${isDark ? 'bg-primary/20' : 'bg-primary/10'} rounded-full flex items-center justify-center ${isDark ? 'text-teal-400' : 'text-primary'}`}>
            <User size={32} />
          </div>
          <div>
            <h2 className={`text-xl font-bold ${textMain}`}>Edit Profile</h2>
            <p className={`text-sm ${textSub}`}>Update your personal information</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className={`block text-sm font-medium ${textSub} mb-1`}>Full Name</label>
            <div className="relative">
              <User size={18} className={`absolute left-3 top-1/2 -translate-y-1/2 ${textSub}`} />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className={`w-full pl-10 pr-4 py-2.5 ${bgInput} ${borderColor} rounded-lg ${textMain} placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary`}
                placeholder="Enter your name"
              />
            </div>
          </div>

          {/* Email (read-only) */}
          <div>
            <label className={`block text-sm font-medium ${textSub} mb-1`}>Email</label>
            <div className="relative">
              <Mail size={18} className={`absolute left-3 top-1/2 -translate-y-1/2 ${textSub}`} />
              <input
                type="email"
                value={formData.email}
                readOnly
                className={`w-full pl-10 pr-4 py-2.5 ${bgInput} ${borderColor} rounded-lg ${textSub} cursor-not-allowed`}
              />
            </div>
            <p className={`text-xs ${textSub} mt-1`}>Email cannot be changed</p>
          </div>

          {/* Phone */}
          <div>
            <label className={`block text-sm font-medium ${textSub} mb-1`}>Phone Number</label>
            <div className="relative">
              <Phone size={18} className={`absolute left-3 top-1/2 -translate-y-1/2 ${textSub}`} />
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className={`w-full pl-10 pr-4 py-2.5 ${bgInput} ${borderColor} rounded-lg ${textMain} placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary`}
                placeholder="Enter phone number"
              />
            </div>
          </div>

          {/* Specialty (for doctors/providers) */}
          {user?.role === 'doctor' && (
            <div>
              <label className={`block text-sm font-medium ${textSub} mb-1`}>Specialty</label>
              <div className="relative">
                <Shield size={18} className={`absolute left-3 top-1/2 -translate-y-1/2 ${textSub}`} />
                <input
                  type="text"
                  value={formData.specialty}
                  onChange={(e) => setFormData({...formData, specialty: e.target.value})}
                  className={`w-full pl-10 pr-4 py-2.5 ${bgInput} ${borderColor} rounded-lg ${textMain} placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary`}
                  placeholder="e.g., General Practitioner, Cardiologist"
                />
              </div>
            </div>
          )}

          {/* Role Badge */}
          <div className={`p-3 ${isDark ? 'bg-slate-700' : 'bg-gray-100'} rounded-lg`}>
            <div className="flex items-center gap-2">
              <Shield size={16} className={isDark ? 'text-teal-400' : 'text-primary'} />
              <span className={`text-sm ${textSub}`}>Role:</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                user?.role === 'admin' 
                  ? 'bg-purple-100 text-purple-700' 
                  : user?.role === 'doctor'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-green-100 text-green-700'
              }`}>
                {user?.role === 'admin' ? 'Administrator' : user?.role === 'doctor' ? 'Doctor' : 'Patient'}
              </span>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 px-4 py-2.5 ${bgInput} ${textSub} rounded-lg hover:opacity-80 transition-opacity`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

