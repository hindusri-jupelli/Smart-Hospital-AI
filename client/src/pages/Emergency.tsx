import { useState, useEffect } from 'react'
import { Search, Loader2, MapPin } from 'lucide-react'
import HospitalCard from '../components/HospitalCard'
import { hospitalService, Hospital } from '../services/hospitalService'

export default function Emergency() {
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [filteredHospitals, setFilteredHospitals] = useState<Hospital[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported in this browser.')
      setLoading(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { longitude, latitude } = pos.coords
        try {
          const data = await hospitalService.getNearby(longitude, latitude)
          setHospitals(data)
        } catch (err) {
          console.error(err)
          setError('Unable to fetch nearby hospitals.')
        } finally {
          setLoading(false)
        }
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      }
    )
  }, [])

  useEffect(() => {
    filterHospitals()
  }, [searchQuery, hospitals])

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
      <div className="bg-white border-b border-gray-100">
        <div className="container-max section-padding !py-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            Emergency Hospitals
          </h1>
          <p className="text-gray-600 text-lg">
            Hospitals near you – select one to view doctors and book an appointment
          </p>
        </div>
      </div>

      <div className="bg-white border-b border-gray-100 sticky top-16 lg:top-20 z-40">
        <div className="container-max section-padding !py-4">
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
        </div>
      </div>

      <div className="container-max section-padding">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-600">{error}</p>
          </div>
        ) : filteredHospitals.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-400 mb-4">
              <MapPin className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No hospitals found
            </h3>
            <p className="text-gray-600">Try again later or adjust your search</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                Showing{' '}
                <span className="font-medium text-gray-900">
                  {filteredHospitals.length}
                </span>{' '}
                hospitals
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
