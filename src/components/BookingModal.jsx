import { useState, useEffect } from 'react'
import { X, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { appointmentAPI, userAPI } from '../services/api'
import socketService from '../services/socket'

export default function BookingModal({ isOpen, onClose, onConfirm, providerId }) {
  const { user } = useAuth()
  const [selectedTime, setSelectedTime] = useState(null)
  const [reason, setReason] = useState('')
  const [date, setDate] = useState('')
  const [providers, setProviders] = useState([])
  const [selectedProvider, setSelectedProvider] = useState(providerId || '')
  const [loading, setLoading] = useState(false)
  const [fetchingProviders, setFetchingProviders] = useState(false)

  useEffect(() => {
    if (isOpen && !providerId) {
      fetchProviders()
    }
  }, [isOpen, providerId])

  const fetchProviders = async () => {
    setFetchingProviders(true)
    try {
      const response = await userAPI.getProviders()
      setProviders(response.data)
      if (response.data.length > 0) {
        setSelectedProvider(response.data[0]._id)
      }
    } catch (error) {
      console.error('Error fetching providers:', error)
    } finally {
      setFetchingProviders(false)
    }
  }

  const timeSlots = ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM']

  const handleConfirm = async () => {
    if (!selectedTime || !date || !selectedProvider) {
      return
    }

    setLoading(true)
    try {
      const appointmentData = {
        patient: user.id,
        provider: selectedProvider,
        date: new Date(date),
        time: selectedTime,
        reason: reason,
        status: 'pending',
        patientName: user.name || user.user_metadata?.name || 'Olusegun'
      }
      
      await appointmentAPI.create(appointmentData)
      
      // Emit socket event for real-time sync with doctor dashboard
      socketService.emitAppointmentCreated(appointmentData)
      
      if (onConfirm) {
        onConfirm()
      }
      onClose()
    } catch (error) {
      console.error('Error booking appointment:', error)
      alert('Failed to book appointment. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      {/* Content */}
      <div className="relative bg-white rounded-2xl p-8 max-w-lg w-full animate-[modalIn_0.3s_ease]">
        {/* Close button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold text-gray-900 mb-6">Book Appointment</h2>

        <div className="space-y-5">
          {/* Provider Selection */}
          {!providerId && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Provider</label>
              {fetchingProviders ? (
                <div className="flex items-center gap-2 text-gray-500">
                  <Loader2 className="animate-spin" size={16} />
                  Loading providers...
                </div>
              ) : (
                <select 
                  value={selectedProvider}
                  onChange={(e) => setSelectedProvider(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none bg-white"
                >
                  {providers.map((provider) => (
                    <option key={provider._id} value={provider._id}>
                      Dr. {provider.name} - {provider.specialty || 'General Practitioner'}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none"
            />
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Time</label>
            <div className="grid grid-cols-3 gap-2">
              {timeSlots.map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                    selectedTime === time
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-700 hover:border-primary border-2 border-transparent'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Visit</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none resize-none"
              placeholder="Describe your symptoms or reason for visit"
            />
          </div>

          {/* Confirm Button */}
          <button
            onClick={handleConfirm}
            disabled={loading || !selectedTime || !date || !selectedProvider}
            className="w-full bg-primary text-white py-3 px-6 rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Booking...
              </>
            ) : (
              'Confirm Booking'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
