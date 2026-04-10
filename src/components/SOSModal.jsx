import { useTheme } from '../context/ThemeContext'
import { X } from 'lucide-react'

export default function SOSModal({ isOpen, onClose }) {
  const { theme } = useTheme()
  
  if (!isOpen) return null

  const isDark = theme === 'dark'
  
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'
  const borderColor = isDark ? 'border-slate-700' : 'border-gray-200'
  const bgInput = isDark ? 'bg-slate-700' : 'bg-gray-100'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative ${bgCard} rounded-2xl p-8 max-w-md w-full text-center animate-[modalIn_0.3s_ease] border ${borderColor}`}>
        <button 
          onClick={onClose}
          className={`absolute top-4 right-4 p-2 ${textSub}`}
        >
          <X size={20} />
        </button>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 bg-red-500 rounded-full animate-ping opacity-20" />
          </div>
          <div className="relative w-24 h-24 bg-red-500 rounded-full flex items-center justify-center mx-auto">
            <svg 
              className="w-12 h-12 text-white animate-[sosShake_0.5s_infinite]" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-red-600 mb-2">SOS Emergency</h2>
        <p className={`${textSub} mb-4`}>Sending emergency alert...</p>

        <div className={`flex items-center justify-center gap-2 p-3 rounded-lg mb-6 ${bgInput}`}>
          <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          </svg>
          <span className={`text-sm ${textSub}`}>Fetching location...</span>
        </div>

        <button 
          onClick={onClose}
className={`w-full px-6 py-3 border-2 ${borderColor} ${textSub} font-medium rounded-lg ${isDark ? 'hover:bg-slate-700' : 'hover:bg-gray-100'} transition-colors`}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

