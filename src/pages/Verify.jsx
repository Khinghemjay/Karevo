import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Search, Scan, Shield, CheckCircle, XCircle } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function Verify() {
  const { theme } = useTheme()
  const [activeTab, setActiveTab] = useState('search')
  const [searchQuery, setSearchQuery] = useState('')
  const [verificationResult, setVerificationResult] = useState(null)
  const [isVerifying, setIsVerifying] = useState(false)

  const isDark = theme === 'dark'
  
  // Theme colors
  const bgMain = isDark ? 'bg-slate-900' : 'bg-gray-50'
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'
  const borderColor = isDark ? 'border-slate-700' : 'border-gray-200'
  const bgInput = isDark ? 'bg-slate-700' : 'bg-white'

  const mockDrugs = {
    'panadol': { name: 'Panadol Extra', manufacturer: 'GlaxoSmithKline', nafdac: '04-8728', status: 'valid', expiry: '2026-12' },
    'amoxicillin': { name: 'Amoxicillin 500mg', manufacturer: 'Pfizer', nafdac: '04-1234', status: 'valid', expiry: '2025-06' },
    'augmentin': { name: 'Augmentin 625mg', manufacturer: 'GlaxoSmithKline', nafdac: '04-5678', status: 'valid', expiry: '2025-09' },
  }

  const handleVerify = () => {
    if (!searchQuery.trim()) return
    setIsVerifying(true)
    
    setTimeout(() => {
      const key = searchQuery.toLowerCase().trim()
      if (mockDrugs[key]) {
        setVerificationResult(mockDrugs[key])
      } else {
        setVerificationResult({ name: searchQuery, status: 'not_found' })
      }
      setIsVerifying(false)
    }, 1500)
  }

  const recentVerifications = [
    { name: 'Panadol Extra', date: 'Today, 2:30 PM', status: 'valid' },
    { name: 'Augmentin 625mg', date: 'Yesterday', status: 'valid' },
    { name: 'Brufen 400mg', date: 'Dec 10, 2024', status: 'invalid' },
  ]

  return (
    <div className={`pt-24 pb-16 min-h-screen ${bgMain}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link to="/" className={`inline-flex items-center gap-2 ${textSub} hover:text-primary mb-4`}>
            <ArrowLeft size={20} />
            Back
          </Link>
          <h1 className={`text-3xl font-bold ${textMain}`}>Drug Verification</h1>
          <p className={`${textSub} mt-1`}>Verify the authenticity of medications using AI</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Verification Form */}
          <div className={`${bgCard} rounded-2xl p-6 shadow-card border ${borderColor}`}>
            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setActiveTab('search')}
                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
activeTab === 'search' 
                    ? 'bg-primary text-white' 
                    : (isDark ? 'bg-slate-700' : 'bg-gray-100') + ' ' + textSub + ' ' + (isDark ? 'hover:bg-slate-600' : 'hover:bg-gray-200')
                }`}
              >
                <Search size={18} className="inline mr-2" />
                Search
              </button>
              <button
                onClick={() => setActiveTab('scan')}
                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
activeTab === 'scan' 
                    ? 'bg-primary text-white' 
                    : (isDark ? 'bg-slate-700' : 'bg-gray-100') + ' ' + textSub + ' ' + (isDark ? 'hover:bg-slate-600' : 'hover:bg-gray-200')
                }`}
              >
                <Scan size={18} className="inline mr-2" />
                Scan
              </button>
            </div>

            {/* Search Tab */}
            {activeTab === 'search' && (
              <div>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Enter drug name (e.g., Panadol, Amoxicillin)"
                    className={`flex-1 px-4 py-3 border-2 ${borderColor} rounded-lg focus:border-primary focus:outline-none ${bgInput} ${textMain}`}
                    onKeyPress={(e) => e.key === 'Enter' && handleVerify()}
                  />
                  <button
                    onClick={handleVerify}
                    disabled={isVerifying}
                    className="px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark disabled:opacity-50 transition-colors"
                  >
                    {isVerifying ? 'Verifying...' : 'Verify'}
                  </button>
                </div>
              </div>
            )}

            {/* Scan Tab */}
            {activeTab === 'scan' && (
              <div className="text-center py-8">
                <div className="w-48 h-48 mx-auto mb-6 border-2 border-dashed border-primary rounded-2xl flex items-center justify-center">
                  <Scan size={48} className="text-primary opacity-50" />
                </div>
                <p className={`${textSub} mb-4`}>Position drug packaging within frame</p>
                <button className="px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors">
                  Start Scan
                </button>
              </div>
            )}
          </div>

          {/* Result */}
          <div className={`${bgCard} rounded-2xl p-6 shadow-card border ${borderColor} min-h-[300px]`}>
            {verificationResult ? (
              verificationResult.status === 'valid' ? (
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle size={40} className="text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-green-600 mb-2">Verified Authentic</h3>
                  <p className={`${textSub} mb-6`}>{verificationResult.name}</p>
                  
                  <div className={`${isDark ? 'bg-slate-700' : 'bg-gray-50'} rounded-lg p-4 text-left`}>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className={textSub}>Manufacturer</span>
                        <span className={`font-medium ${textMain}`}>{verificationResult.manufacturer}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={textSub}>NAFDAC No.</span>
                        <span className="font-medium font-mono">{verificationResult.nafdac}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={textSub}>Expiry Date</span>
                        <span className={`font-medium ${textMain}`}>{verificationResult.expiry}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : verificationResult.status === 'not_found' ? (
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-4 bg-yellow-100 rounded-full flex items-center justify-center">
                    <Search size={40} className="text-yellow-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-yellow-600 mb-2">Not Found</h3>
                  <p className={`${textSub} mb-4`}>
                    "{verificationResult.name}" was not found in our database.
                  </p>
                  <p className="text-sm text-gray-500">
                    This does not necessarily mean it's counterfeit. Try searching with different keywords.
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                    <XCircle size={40} className="text-red-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-red-600 mb-2">Warning: Not Verified</h3>
                  <p className={textSub}>This drug could not be verified.</p>
                </div>
              )
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <Shield size={64} className="text-gray-300 mb-4" />
                <p className={textSub}>Search for a drug to verify</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Verifications */}
        <div className={`mt-8 ${bgCard} rounded-2xl p-6 shadow-card border ${borderColor}`}>
          <h3 className={`text-lg font-bold ${textMain} mb-4`}>Recent Verifications</h3>
          <div className="space-y-3">
            {recentVerifications.map((item, index) => (
              <div key={index} className={`flex items-center gap-4 p-4 ${isDark ? 'bg-slate-700' : 'bg-gray-50'} rounded-lg`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  item.status === 'valid' ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {item.status === 'valid' ? (
                    <CheckCircle size={20} className="text-green-600" />
                  ) : (
                    <XCircle size={20} className="text-red-600" />
                  )}
                </div>
                <div className="flex-1">
                  <span className={`font-medium ${textMain}`}>{item.name}</span>
                  <span className={`text-sm ${textSub} ml-2`}>{item.date}</span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  item.status === 'valid' 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-red-100 text-red-700'
                }`}>
                  {item.status === 'valid' ? 'Verified' : 'Failed'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

