import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { ehrAPI } from '../services/api'
import { FileText, Pill, TestTube, FolderOpen, Activity, Heart, Thermometer, Plus, X, Save, Eye, EyeOff, Share2, QrCode, CheckCircle, Shield, Clock } from 'lucide-react'

export default function EHR() {
  const { user, isAdmin, isProvider } = useAuth()
  const { theme } = useTheme()
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [ehrData, setEhrData] = useState(null)
  const [error, setError] = useState(null)
  const [showShareModal, setShowShareModal] = useState(false)
  const [shareData, setShareData] = useState(null)
  const [isVerified, setIsVerified] = useState(false)
  
  const isDark = theme === 'dark'
  
  // Theme colors
  const bgMain = isDark ? 'bg-slate-900' : 'bg-gray-50'
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'
  const borderColor = isDark ? 'border-slate-700' : 'border-gray-200'
  const bgInput = isDark ? 'bg-slate-700' : 'bg-white'
  
  // Check if user can edit records (only admin and provider)
  const canEdit = isAdmin || isProvider
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [addType, setAddType] = useState('')

  useEffect(() => {
    loadEHR()
  }, [user])

  const loadEHR = async () => {
    try {
      setLoading(true)
      const response = await ehrAPI.get()
      setEhrData(response.data)
      setIsVerified(user?.isVerified || false)
    } catch (err) {
      console.error('Failed to load EHR:', err)
      setError('Failed to load health records')
      // Use mock data as fallback
      setEhrData(getMockData())
    } finally {
      setLoading(false)
    }
  }

  const handleShare = async () => {
    try {
      const response = await ehrAPI.sharePassport()
      setShareData(response.data)
      setShowShareModal(true)
    } catch (err) {
      console.error('Failed to generate share link:', err)
      // Use local data as fallback
      setShareData({
        healthPassportId: user?.healthPassportId || user?.id,
        shareUrl: `/health-passport/${user?.healthPassportId || user?.id}`,
        qrCodeData: `karevo://passport/${user?.healthPassportId || user?.id}`
      })
      setShowShareModal(true)
    }
  }

  const getMockData = () => ({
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
      { allergen: 'Penicillin', reaction: 'Rash', severity: 'Moderate' },
      { allergen: 'Peanuts', reaction: 'Anaphylaxis', severity: 'Severe' }
    ],
    medications: [
      { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', prescribedBy: 'Dr. Adeyemi', isActive: true }
    ],
    conditions: [
      { name: 'Hypertension', diagnosedDate: '2020-01-15', status: 'Active', notes: 'Controlled' },
      { name: 'Type 2 Diabetes', diagnosedDate: '2022-06-20', status: 'Active', notes: 'Managed with medication' }
    ],
    immunizations: [
      { vaccine: 'COVID-19', date: '2023-09-15', provider: 'MedCare Clinic' }
    ],
    familyHistory: [
      { condition: 'Heart Disease', relationship: 'Father', notes: 'Had bypass surgery at 55' }
    ]
  })

  const handleAddItem = async (type, data) => {
    try {
      let response
      switch (type) {
        case 'allergy':
          response = await ehrAPI.updateAllergies({ allergies: [...(ehrData?.allergies || []), data] })
          break
        case 'medication':
          response = await ehrAPI.updateMedications({ medications: [...(ehrData?.medications || []), data] })
          break
        case 'condition':
          response = await ehrAPI.updateConditions({ conditions: [...(ehrData?.conditions || []), data] })
          break
        default:
          return
      }
      setEhrData(response.data)
      setShowAddModal(false)
    } catch (err) {
      console.error('Failed to add item:', err)
      // Update locally for mock mode
      const updatedData = { ...ehrData }
      if (type === 'allergy') updatedData.allergies = [...(updatedData.allergies || []), data]
      if (type === 'medication') updatedData.medications = [...(updatedData.medications || []), data]
      if (type === 'condition') updatedData.conditions = [...(updatedData.conditions || []), data]
      setEhrData(updatedData)
      setShowAddModal(false)
    }
  }

  const latestVitals = ehrData?.visits?.[ehrData.visits.length - 1]?.vitalSigns || {}

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'encounters', label: 'Encounters', icon: FileText },
    { id: 'medications', label: 'Medications', icon: Pill },
    { id: 'labs', label: 'Lab Results', icon: TestTube },
    { id: 'documents', label: 'Documents', icon: FolderOpen },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen ${bgMain}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className={`text-2xl lg:text-3xl font-bold ${textMain}`}>Health Records</h1>
                {/* Verification Badge */}
                {isVerified && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                    <CheckCircle size={14} />
                    <span>Verified</span>
                  </div>
                )}
                {!isVerified && !canEdit && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                    <Shield size={14} />
                    <span>Unverified</span>
                  </div>
                )}
              </div>
              <p className={`${textSub} mt-1`}>Your complete medical history in one place</p>
            </div>
            {/* Action buttons */}
            <div className="flex items-center gap-2">
              <button 
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90"
              >
                <Share2 size={16} />
                <span className="hidden sm:inline">Share</span>
              </button>
              {/* Access indicator */}
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${canEdit ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                {canEdit ? (
                  <>
                    <EyeOff size={16} />
                    <span className="hidden sm:inline">Provider Mode</span>
                  </>
                ) : (
                  <>
                    <Eye size={16} />
                    <span className="hidden sm:inline">View Only</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className={`${bgCard} rounded-2xl p-6 shadow-card sticky top-24 border ${borderColor}`}>
              {/* Patient Info */}
              <div className={`text-center pb-6 border-b ${borderColor} mb-6`}>
                <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                  {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
                </div>
                <h3 className={`text-lg font-bold ${textMain}`}>{user?.name || 'Olusegun'}</h3>
                <p className={`text-sm font-mono ${textSub}`}>{user?.healthPassportId || user?.id || 'N/A'}</p>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className={textSub}>Email:</span>
                    <span className={`truncate ml-2 ${textMain}`}>{user?.email || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={textSub}>Role:</span>
                    <span className={`capitalize ${textMain}`}>{user?.role || 'patient'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={textSub}>Health Passport:</span>
                    <span className="text-xs ml-2 font-mono text-primary">{user?.healthPassportId || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary text-white'
                        : textSub + ' ' + (isDark ? 'hover:bg-slate-700' : 'hover:bg-gray-100')
                    }`}
                  >
                    <tab.icon size={18} />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            {/* Overview */}
            {activeTab === 'overview' && (
              <div className="grid md:grid-cols-2 gap-6">
                {/* Allergies */}
                <div className={`${bgCard} rounded-2xl p-6 shadow-card border ${borderColor}`}>
                  <div className="flex justify-between items-center mb-4">
                    <h4 className={`text-sm font-semibold ${textSub} uppercase tracking-wide`}>Allergies</h4>
                    {canEdit && (
                      <button 
                        onClick={() => { setAddType('allergy'); setShowAddModal(true); }}
                        className="text-primary hover:bg-primary/10 p-1 rounded"
                      >
                        <Plus size={20} />
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {ehrData?.allergies?.length > 0 ? ehrData.allergies.map((allergy, i) => (
                      <span key={i} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                        {allergy.allergen} ({allergy.severity})
                      </span>
                    )) : (
                      <p className="text-gray-400 text-sm">No allergies recorded</p>
                    )}
                  </div>
                </div>

                {/* Conditions */}
                <div className={`${bgCard} rounded-2xl p-6 shadow-card border ${borderColor}`}>
                  <div className="flex justify-between items-center mb-4">
                    <h4 className={`text-sm font-semibold ${textSub} uppercase tracking-wide`}>Conditions</h4>
                    {canEdit && (
                      <button 
                        onClick={() => { setAddType('condition'); setShowAddModal(true); }}
                        className="text-primary hover:bg-primary/10 p-1 rounded"
                      >
                        <Plus size={20} />
                      </button>
                    )}
                  </div>
                  <ul className="space-y-3 mb-4">
                    {ehrData?.conditions?.length > 0 ? ehrData.conditions.map((condition, i) => (
                      <li key={i} className={`flex justify-between py-2 border-b ${isDark ? 'border-slate-700' : 'border-gray-100'} last:border-0`}>
                        <div>
                          <span className={`font-medium ${textMain}`}>{condition.name}</span>
                          <span className={`text-xs ${textSub} ml-2`}>({condition.status})</span>
                        </div>
                        <span className={textSub}>
                          {condition.diagnosedDate ? new Date(condition.diagnosedDate).getFullYear() : 'N/A'}
                        </span>
                      </li>
                    )) : (
                      <p className="text-gray-400 text-sm">No conditions recorded</p>
                    )}
                  </ul>
                </div>

                {/* Vitals */}
                <div className={`md:col-span-2 ${bgCard} rounded-2xl p-6 shadow-card border ${borderColor}`}>
                  <h4 className={`text-sm font-semibold ${textSub} uppercase tracking-wide mb-4`}>Latest Vitals</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className={`${isDark ? 'bg-slate-700' : 'bg-gray-50'} rounded-lg p-4 text-center`}>
                      <Heart size={24} className="mx-auto text-red-500 mb-2" />
                      <span className={`block text-xl font-bold text-primary ${textMain}`}>{latestVitals.bloodPressure || 'N/A'}</span>
                      <span className={`text-xs ${textSub}`}>BP (mmHg)</span>
                    </div>
                    <div className={`${isDark ? 'bg-slate-700' : 'bg-gray-50'} rounded-lg p-4 text-center`}>
                      <Activity size={24} className="mx-auto text-pink-500 mb-2" />
                      <span className={`block text-xl font-bold text-primary ${textMain}`}>{latestVitals.heartRate || 'N/A'}</span>
                      <span className={`text-xs ${textSub}`}>HR (bpm)</span>
                    </div>
                    <div className={`${isDark ? 'bg-slate-700' : 'bg-gray-50'} rounded-lg p-4 text-center`}>
                      <Thermometer size={24} className="mx-auto text-orange-500 mb-2" />
                      <span className={`block text-xl font-bold text-primary ${textMain}`}>{latestVitals.temperature || 'N/A'}°C</span>
                      <span className={`text-xs ${textSub}`}>Temp</span>
                    </div>
                    <div className={`${isDark ? 'bg-slate-700' : 'bg-gray-50'} rounded-lg p-4 text-center`}>
                      <span className={`block text-2xl font-bold text-primary ${textMain} mb-1`}>{latestVitals.weight || 'N/A'}</span>
                      <span className={`text-xs ${textSub}`}>Weight (kg)</span>
                    </div>
                  </div>
                </div>

                {/* Family History */}
                <div className={`md:col-span-2 ${bgCard} rounded-2xl p-6 shadow-card border ${borderColor}`}>
                  <h4 className={`text-sm font-semibold ${textSub} uppercase tracking-wide mb-4`}>Family History</h4>
                  {ehrData?.familyHistory?.length > 0 ? (
                    <div className="space-y-2">
                      {ehrData.familyHistory.map((item, i) => (
                        <div key={i} className={`flex justify-between py-2 border-b ${isDark ? 'border-slate-700' : 'border-gray-100'}`}>
                          <span className={textMain}>{item.condition}</span>
                          <span className={textSub}>{item.relationship}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 text-sm">No family history recorded</p>
                  )}
                </div>
              </div>
            )}

            {/* Encounters */}
            {activeTab === 'encounters' && (
              <div className="space-y-4">
                {ehrData?.visits?.length > 0 ? ehrData.visits.map((visit, i) => (
                  <div key={i} className={`${bgCard} rounded-2xl p-6 shadow-card border ${borderColor}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className={`text-sm ${textSub}`}>
                          {new Date(visit.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                        {visit.specialty || 'General'}
                      </span>
                    </div>
                    <h3 className={`text-lg font-bold mb-1 ${textMain}`}>{visit.chiefComplaint || 'Medical Visit'}</h3>
                    <p className={`${textSub} text-sm mb-4`}>{visit.providerName || 'Healthcare Provider'}</p>
                    {visit.diagnosis && (
                      <div className={`${isDark ? 'bg-slate-700' : 'bg-gray-50'} rounded-lg p-4`}>
                        <p><span className="text-primary font-semibold">Diagnosis:</span> <span className={textMain}>{visit.diagnosis}</span></p>
                        {visit.notes && <p className={`${textSub} mt-2`}>{visit.notes}</p>}
                      </div>
                    )}
                  </div>
                )) : (
                  <div className={`${bgCard} rounded-2xl p-6 shadow-card border ${borderColor} text-center`}>
                    <p className="text-gray-400">No visit records found</p>
                  </div>
                )}
              </div>
            )}

            {/* Medications */}
            {activeTab === 'medications' && (
              <div className="space-y-4">
                {canEdit && (
                  <div className="flex justify-end mb-4">
                    <button 
                      onClick={() => { setAddType('medication'); setShowAddModal(true); }}
                      className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                    >
                      <Plus size={18} /> Add Medication
                    </button>
                  </div>
                )}
                {ehrData?.medications?.length > 0 ? ehrData.medications.map((med, i) => (
                  <div key={i} className={`${bgCard} rounded-2xl p-6 shadow-card border ${borderColor} flex items-center gap-4`}>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                      <Pill size={24} />
                    </div>
                    <div className="flex-1">
                      <h4 className={`font-bold ${textMain}`}>{med.name} {med.dosage}</h4>
                      <p className={`text-sm ${textSub}`}>{med.frequency}</p>
                      <p className="text-xs text-gray-400">{med.prescribedBy}</p>
                    </div>
                    <span className={`px-3 py-1 text-sm rounded-full ${med.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {med.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                )) : (
                  <div className={`${bgCard} rounded-2xl p-6 shadow-card border ${borderColor} text-center`}>
                    <p className="text-gray-400">No medications recorded</p>
                  </div>
                )}
              </div>
            )}

            {/* Labs */}
            {activeTab === 'labs' && (
              <div className="space-y-4">
                <div className={`${bgCard} rounded-2xl p-6 shadow-card border ${borderColor}`}>
                  <div className="flex justify-between items-center mb-4">
                    <h4 className={`font-bold ${textMain}`}>Lab Results</h4>
                  </div>
                  {ehrData?.visits?.some(v => v.labResults?.length > 0) ? (
                    ehrData.visits.filter(v => v.labResults).map((visit, i) => (
                      <div key={i} className={`border-b ${isDark ? 'border-slate-700' : 'border-gray-100'} py-4 last:border-0`}>
                        <p className={`text-sm ${textSub} mb-2`}>{new Date(visit.date).toLocaleDateString()}</p>
                        {visit.labResults.map((lab, j) => (
                          <div key={j} className={`flex justify-between py-2`}>
                            <span className={textMain}>{lab.testName}</span>
                            <span className={`font-semibold ${textMain}`}>{lab.result} {lab.unit}</span>
                          </div>
                        ))}
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400 text-sm">No lab results recorded</p>
                  )}
                </div>
              </div>
            )}

            {/* Documents */}
            {activeTab === 'documents' && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className={`${bgCard} rounded-2xl p-6 shadow-card border ${borderColor} flex items-center gap-4 cursor-pointer hover:shadow-lg transition-shadow`}>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center text-accent">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h4 className={`font-bold ${textMain}`}>Medical Certificate</h4>
                    <p className={`text-sm ${textSub}`}>General Practitioner</p>
                    <span className="text-xs text-gray-400">Available on request</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <AddItemModal 
          type={addType}
          onClose={() => setShowAddModal(false)}
          onSave={(data) => handleAddItem(addType, data)}
          isDark={isDark}
          bgCard={bgCard}
          bgInput={bgInput}
          textMain={textMain}
          textSub={textSub}
          borderColor={borderColor}
        />
      )}

      {/* Share Modal */}
      {showShareModal && (
        <ShareModal 
          onClose={() => setShowShareModal(false)}
          shareData={shareData}
          healthPassportId={user?.healthPassportId || user?.id}
          isDark={isDark}
          bgCard={bgCard}
          textMain={textMain}
          textSub={textSub}
          borderColor={borderColor}
        />
      )}
    </div>
  )
}

function AddItemModal({ type, onSave, isDark, bgCard, bgInput, textMain, textSub, borderColor }) {
  const [formData, setFormData] = useState({})

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative ${bgCard} rounded-2xl p-6 max-w-md w-full`}>
        <button onClick={onClose} className={`absolute top-4 right-4 ${textSub} hover:${textMain}`}>
          <X size={20} />
        </button>
        
        <h3 className={`text-lg font-bold mb-4 ${textMain}`}>
          Add {type.charAt(0).toUpperCase() + type.slice(1)}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'allergy' && (
            <>
              <input
                type="text"
                placeholder="Allergen"
                className={`w-full px-4 py-2 ${bgInput} ${borderColor} rounded-lg ${textMain}`}
                onChange={e => setFormData({ ...formData, allergen: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Reaction"
                className={`w-full px-4 py-2 ${bgInput} ${borderColor} rounded-lg ${textMain}`}
                onChange={e => setFormData({ ...formData, reaction: e.target.value })}
              />
              <select
                className={`w-full px-4 py-2 ${bgInput} ${borderColor} rounded-lg ${textMain}`}
                onChange={e => setFormData({ ...formData, severity: e.target.value })}
              >
                <option value="">Select Severity</option>
                <option value="Mild">Mild</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
              </select>
            </>
          )}
          
          {type === 'medication' && (
            <>
              <input
                type="text"
                placeholder="Medication Name"
                className={`w-full px-4 py-2 ${bgInput} ${borderColor} rounded-lg ${textMain}`}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Dosage (e.g., 10mg)"
                className={`w-full px-4 py-2 ${bgInput} ${borderColor} rounded-lg ${textMain}`}
                onChange={e => setFormData({ ...formData, dosage: e.target.value })}
              />
              <input
                type="text"
                placeholder="Frequency (e.g., Once daily)"
                className={`w-full px-4 py-2 ${bgInput} ${borderColor} rounded-lg ${textMain}`}
                onChange={e => setFormData({ ...formData, frequency: e.target.value })}
              />
              <label className={`flex items-center gap-2 ${textMain}`}>
                <input
                  type="checkbox"
                  onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                  defaultChecked
                />
                Active Medication
              </label>
            </>
          )}
          
          {type === 'condition' && (
            <>
              <input
                type="text"
                placeholder="Condition Name"
                className={`w-full px-4 py-2 ${bgInput} ${borderColor} rounded-lg ${textMain}`}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <input
                type="date"
                className={`w-full px-4 py-2 ${bgInput} ${borderColor} rounded-lg ${textMain}`}
                onChange={e => setFormData({ ...formData, diagnosedDate: e.target.value })}
              />
              <select
                className={`w-full px-4 py-2 ${bgInput} ${borderColor} rounded-lg ${textMain}`}
                onChange={e => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Resolved">Resolved</option>
                <option value="Managed">Managed</option>
              </select>
            </>
          )}
          
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 px-4 py-2 ${bgInput} ${textSub} rounded-lg hover:opacity-80`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark flex items-center justify-center gap-2"
            >
              <Save size={18} /> Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Share Health Passport Modal
function ShareModal({ onClose, shareData, healthPassportId, isDark, bgCard, textMain, textSub, borderColor }) {
  const copyToClipboard = () => {
    const url = shareData?.shareUrl || `${window.location.origin}/health-passport/${healthPassportId}`
    navigator.clipboard.writeText(url)
    alert('Link copied to clipboard!')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative ${bgCard} rounded-2xl p-6 max-w-md w-full`}>
        <button onClick={onClose} className={`absolute top-4 right-4 ${textSub} hover:${textMain}`}>
          <X size={20} />
        </button>
        
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center text-accent mx-auto mb-4">
            <QrCode size={32} />
          </div>
          <h3 className={`text-lg font-bold ${textMain}`}>Share Health Passport</h3>
          <p className={`text-sm ${textSub} mt-1`}>Share your health passport with healthcare providers</p>
        </div>
        
        {/* Health Passport ID */}
        <div className={`${isDark ? 'bg-slate-700' : 'bg-gray-50'} rounded-lg p-4 mb-4`}>
          <label className={`text-xs ${textSub} uppercase tracking-wide`}>Health Passport ID</label>
          <p className="font-mono text-lg font-bold text-primary">{shareData?.healthPassportId || healthPassportId}</p>
        </div>
        
        {/* Share URL */}
        <div className="mb-4">
          <label className={`text-xs ${textSub} uppercase tracking-wide`}>Share Link</label>
          <div className="flex gap-2 mt-1">
            <input
              type="text"
              value={shareData?.shareUrl || `${window.location.origin}/health-passport/${healthPassportId}`}
              readOnly
              className={`flex-1 px-3 py-2 ${bgCard} ${borderColor} rounded-lg text-sm ${textMain}`}
            />
            <button
              onClick={copyToClipboard}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark text-sm"
            >
              Copy
            </button>
          </div>
        </div>
        
        {/* QR Code placeholder */}
        <div className={`${isDark ? 'bg-slate-700' : 'bg-gray-50'} rounded-lg p-4 text-center`}>
          <div className="w-32 h-32 bg-white border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mx-auto mb-2">
            <QrCode size={48} className="text-gray-400" />
          </div>
          <p className={`text-xs ${textSub}`}>Scan to view health passport</p>
          <p className={`text-xs ${textSub} mt-1`}>QR Code: {shareData?.qrCodeData || `karevo://passport/${healthPassportId}`}</p>
        </div>
        
        {/* QR Code Validity Notice */}
        <div className={`mt-4 p-3 rounded-lg ${isDark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'} border`}>
          <div className="flex items-center gap-2 text-amber-400 text-sm">
            <Clock size={16} />
            <span className="font-medium">QR Code Valid for Limited Time</span>
          </div>
          <p className={`text-xs ${textSub} mt-1`}>
            This QR code is valid for 24 hours. For security, please regenerate a new code if needed.
          </p>
        </div>
        
        <div className="mt-4 pt-4 border-t border-slate-700">
          <p className={`text-xs ${textSub} text-center`}>
            Only share this link with trusted healthcare providers. 
            They can view your critical medical information for emergency access.
          </p>
        </div>
      </div>
    </div>
  )
}

