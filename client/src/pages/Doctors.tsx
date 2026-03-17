import { useState, useEffect } from 'react'
import { Search, Filter, Loader2 } from 'lucide-react'
import DoctorCard from '../components/DoctorCard'
import { doctorService, Doctor } from '../services/doctorService'

// specialization list is derived from the server data so that
// the filter options always match what the backend actually returns.
// we start with only the "All Specializations" placeholder and
// populate the rest once the doctors have been fetched.

// (we can't declare a static array here because the API may return
// values such as "Cardiology" instead of "Cardiologist" which would
// otherwise make the filter never match.)

const defaultSpecializations = ['All Specializations']

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [symptomQuery, setSymptomQuery] = useState('')
  const [recommended, setRecommended] = useState('')
  const [hospitalFilter, setHospitalFilter] = useState('')
  const [specializations, setSpecializations] = useState<string[]>(defaultSpecializations)
  const [selectedSpecialization, setSelectedSpecialization] = useState(defaultSpecializations[0])

  useEffect(() => {
    fetchDoctors()
  }, [])

  // grab hospital query param if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const h = params.get('hospital') || ''
    if (h) setHospitalFilter(h)
  }, [])

  // rebuild the specialization list whenever the doctor set changes
  useEffect(() => {
    if (doctors.length > 0) {
      const specs = Array.from(
        new Set(doctors.map((d) => d.specialization))
      ).sort()
      setSpecializations([defaultSpecializations[0], ...specs])
    }
  }, [doctors])

  useEffect(() => {
    filterDoctors()
  }, [searchQuery, selectedSpecialization, hospitalFilter, doctors])

  const fetchDoctors = async () => {
    try {
      const data = await doctorService.getAllDoctors()
      setDoctors(data)
    } catch {
      // Use mock data if API fails
      setDoctors([
        { id: '1', name: 'Dr. Sarah Johnson', specialization: 'Cardiologist', hospital: 'City Hospital', consultationFee: 150, availability: 'Mon-Fri 9AM-5PM' },
        { id: '2', name: 'Dr. Michael Chen', specialization: 'Neurologist', hospital: 'Central Medical', consultationFee: 175, availability: 'Mon-Sat 10AM-6PM' },
        { id: '3', name: 'Dr. Emily Williams', specialization: 'Pediatrician', hospital: "Children's Hospital", consultationFee: 120, availability: 'Mon-Fri 8AM-4PM' },
        { id: '4', name: 'Dr. James Anderson', specialization: 'Orthopedist', hospital: 'Metro Health Center', consultationFee: 160, availability: 'Tue-Sat 9AM-5PM' },
        { id: '5', name: 'Dr. Lisa Martinez', specialization: 'Dermatologist', hospital: 'Skin Care Clinic', consultationFee: 140, availability: 'Mon-Fri 10AM-6PM' },
        { id: '6', name: 'Dr. Robert Taylor', specialization: 'Psychiatrist', hospital: 'Mental Health Institute', consultationFee: 180, availability: 'Mon-Thu 9AM-4PM' },
        { id: '7', name: 'Dr. Jennifer Brown', specialization: 'General Physician', hospital: 'Family Care Center', consultationFee: 100, availability: 'Mon-Sat 8AM-6PM' },
        { id: '8', name: 'Dr. David Wilson', specialization: 'Cardiologist', hospital: 'Heart Care Hospital', consultationFee: 200, availability: 'Mon-Fri 9AM-5PM' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleRecommend = async () => {
    if (!symptomQuery) return
    try {
      const spec = await doctorService.recommend(symptomQuery)
      if (spec) {
        setRecommended(spec)
        setSelectedSpecialization(spec)
      }
    } catch (err) {
      console.error('Recommendation failed', err)
    }
  }

  const filterDoctors = () => {
    let filtered = [...doctors]

    if (searchQuery) {
      filtered = filtered.filter(
        (doctor) =>
          doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doctor.hospital.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (hospitalFilter) {
      filtered = filtered.filter((doctor) => {
        const h = (doctor.hospital || '').toString().toLowerCase()
        const hid = (doctor.hospitalId || '').toString().toLowerCase()
        const filt = hospitalFilter.toLowerCase()
        return (
          h === filt ||
          hid === filt ||
          h.includes(filt)
        )
      })
    }

    if (selectedSpecialization !== defaultSpecializations[0]) {
      // compare case‑insensitively so the UI doesn't break if the API
      // returns "cardiology" instead of "Cardiology" etc.
      filtered = filtered.filter(
        (doctor) =>
          doctor.specialization.toLowerCase() ===
          selectedSpecialization.toLowerCase()
      )
    }

    setFilteredDoctors(filtered)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="container-max section-padding !py-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            Find Your Doctor
          </h1>
          <p className="text-gray-600 text-lg">
            Browse our network of expert healthcare professionals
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
                placeholder="Search by name or hospital..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {/* Symptom recommendation */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Describe your symptoms (e.g. fever, cough...)"
                value={symptomQuery}
                onChange={(e) => setSymptomQuery(e.target.value)}
                className="w-full pl-4 pr-28 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={handleRecommend}
                className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary px-3 py-1 text-sm"
              >
                Recommend
              </button>
            </div>

            {/* Specialization Filter */}
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
                className="pl-12 pr-8 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-white min-w-[200px]"
              >
                {specializations.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {recommended && (
            <div className="mt-2 text-sm text-primary-600">
              Suggested specialty: <strong>{recommended}</strong>
            </div>
          )}
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="container-max section-padding">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-400 mb-4">
              <Search className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No doctors found
            </h3>
            <p className="text-gray-600">
              Try adjusting your search or filter criteria
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                Showing <span className="font-medium text-gray-900">{filteredDoctors.length}</span> doctors
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
