import { useState, useEffect } from 'react'
import { Search, Loader2, MapPin } from 'lucide-react'
import HospitalCard from '../components/HospitalCard'
import { hospitalService, Hospital } from '../services/hospitalService'

export default function Hospitals() {
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [filteredHospitals, setFilteredHospitals] = useState<Hospital[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'icu'>('all')

  useEffect(() => {
    fetchHospitals()
  }, [filterType])

  useEffect(() => {
    filterHospitals()
  }, [searchQuery, hospitals])

  const fetchHospitals = async () => {
    setLoading(true)
    try {
      let data: Hospital[]
      if (filterType === 'icu') {
        data = await hospitalService.getAvailableICU()
      } else {
        data = await hospitalService.getAllHospitals()
      }
      setHospitals(data)
    } catch {
      // Use mock data if API fails
      setHospitals([
        { id: '1', name: 'City General Hospital', icuBeds: 50, generalBeds: 200, address: '123 Medical Center Drive, Downtown', phone: '(555) 123-4567' },
        { id: '2', name: 'Central Medical Center', icuBeds: 35, generalBeds: 150, address: '456 Health Avenue, Midtown', phone: '(555) 234-5678' },
        { id: '3', name: 'Metro Health Institute', icuBeds: 40, generalBeds: 180, address: '789 Care Street, Uptown', phone: '(555) 345-6789' },
        { id: '4', name: "St. Mary's Hospital", icuBeds: 25, generalBeds: 120, address: '321 Grace Lane, Westside', phone: '(555) 456-7890' },
        { id: '5', name: 'Sunrise Medical Complex', icuBeds: 60, generalBeds: 250, address: '654 Wellness Blvd, Eastside', phone: '(555) 567-8901' },
        { id: '6', name: "Children's Specialty Hospital", icuBeds: 20, generalBeds: 100, address: '987 Pediatric Way, Northside', phone: '(555) 678-9012' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const filterHospitals = () => {
    let filtered = [...hospitals]

    if (searchQuery) {
      filtered = filtered.filter(
        (hospital) =>
          hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          hospital.address?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    setFilteredHospitals(filtered)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="container-max section-padding !py-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            Partner Hospitals
          </h1>
          <p className="text-gray-600 text-lg">
            Find world-class healthcare facilities near you
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-gray-100 sticky top-16 lg:top-20 z-40">
        <div className="container-max section-padding !py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by hospital name or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilterType('all')}
                className={`px-5 py-3 rounded-xl font-medium transition-colors ${
                  filterType === 'all'
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                All Hospitals
              </button>
              <button
                onClick={() => setFilterType('icu')}
                className={`px-5 py-3 rounded-xl font-medium transition-colors ${
                  filterType === 'icu'
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                ICU Available
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hospitals Grid */}
      <div className="container-max section-padding">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        ) : filteredHospitals.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-400 mb-4">
              <MapPin className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No hospitals found
            </h3>
            <p className="text-gray-600">
              Try adjusting your search criteria
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                Showing <span className="font-medium text-gray-900">{filteredHospitals.length}</span> hospitals
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredHospitals.map((hospital) => (
                <HospitalCard key={hospital.id} hospital={hospital} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
