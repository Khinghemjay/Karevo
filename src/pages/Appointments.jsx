import { useState } from 'react'
import { Search, Star, MapPin } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function Appointments({ onBookClick }) {
  const { theme } = useTheme()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  const isDark = theme === 'dark'
  
  // Theme colors
  const bgMain = isDark ? 'bg-slate-900' : 'bg-gray-50'
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'
  const borderColor = isDark ? 'border-slate-700' : 'border-gray-200'
  const bgInput = isDark ? 'bg-slate-700' : 'bg-white'

  const filters = ['All', 'General', 'Cardiology', 'Pediatrics', 'Dental']

  const providers = [
    {
      id: 1,
      name: 'Dr. Adesuwa Adeyemi',
      specialty: 'General Practitioner',
      location: 'MedCare Clinic, Ogbomoso',
      rating: 4.9,
      reviews: 42,
      avatar: 'DA'
    },
    {
      id: 2,
      name: 'Dr. Olumide Okonkwo',
      specialty: 'Cardiologist',
      location: 'Ogbomoso General Hospital',
      rating: 4.8,
      reviews: 28,
      avatar: 'OO'
    },
    {
      id: 3,
      name: 'Dr. Fatima Mohammed',
      specialty: 'Pediatrician',
      location: 'Children First Hospital, Ogbomoso',
      rating: 5.0,
      reviews: 56,
      avatar: 'FM'
    },
    {
      id: 4,
      name: 'Dr. Chukwudi Okafor',
      specialty: 'Dentist',
      location: 'Smile Dental Clinic, Ogbomoso',
      rating: 4.7,
      reviews: 34,
      avatar: 'CO'
    },
  ]

  const filteredProviders = providers.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.specialty.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = activeFilter === 'All' || p.specialty.includes(activeFilter)
    return matchesSearch && matchesFilter
  })

  return (
    <div className={`min-h-screen ${bgMain}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-2xl lg:text-3xl font-bold ${textMain}`}>Book Appointment</h1>
          <p className={`${textSub} mt-1`}>Find and book appointments with healthcare providers</p>
        </div>

        {/* Search & Filters */}
        <div className="mb-8">
          <div className="flex gap-3 mb-4">
            <div className="flex-1 relative">
              <Search size={20} className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-400' : 'text-gray-400'}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search providers, specialties..."
                className={`w-full pl-12 pr-4 py-3 border-2 ${borderColor} rounded-lg focus:border-primary focus:outline-none ${bgInput} ${textMain}`}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeFilter === filter
                    ? 'bg-primary text-white'
                    : `${bgCard} ${textSub} border ${borderColor} hover:border-primary`
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Providers List */}
        <div className="space-y-4">
          {filteredProviders.map((provider) => (
            <div
              key={provider.id}
              className={`${bgCard} rounded-2xl p-6 shadow-card flex items-center gap-6 border ${borderColor}`}
            >
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-light rounded-full flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                {provider.avatar}
              </div>
              <div className="flex-1">
                <h3 className={`text-lg font-bold ${textMain}`}>{provider.name}</h3>
                <p className="text-primary text-sm">{provider.specialty}</p>
                <div className={`flex items-center gap-1 ${textSub} text-sm mt-1`}>
                  <MapPin size={14} />
                  {provider.location}
                </div>
                <div className="flex items-center gap-1 mt-2">
                  <Star size={14} className="text-yellow-500 fill-yellow-500" />
                  <span className="font-medium">{provider.rating}</span>
                  <span className={`${textSub} text-sm`}>({provider.reviews} reviews)</span>
                </div>
              </div>
              <button
                onClick={onBookClick}
                className="px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors"
              >
                Book Now
              </button>
            </div>
          ))}
        </div>

        {filteredProviders.length === 0 && (
          <div className="text-center py-12">
            <p className={textSub}>No providers found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  )
}

