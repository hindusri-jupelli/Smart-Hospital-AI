import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Calendar, Clock, User, FileText, Loader2, CheckCircle } from 'lucide-react'
import { doctorService, Doctor } from '../services/doctorService'
import { appointmentService, AvailableSlot } from '../services/appointmentService'
import { useAuth } from '../context/AuthContext'

export default function AppointmentForm() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    doctorId: searchParams.get('doctor') || '',
    date: '',
    time: '',
    notes: '',
  })

  useEffect(() => {
    fetchDoctors()
  }, [])

  useEffect(() => {
    if (formData.doctorId && formData.date) {
      fetchAvailableSlots()
    }
  }, [formData.doctorId, formData.date])

  const fetchDoctors = async () => {
    try {
      const data = await doctorService.getAvailableDoctors()
      setDoctors(data)
    } catch {
      // Use mock data if API fails
      setDoctors([
        { id: '1', name: 'Dr. Sarah Johnson', specialization: 'Cardiologist', hospital: 'City Hospital', consultationFee: 150, availability: 'Mon-Fri' },
        { id: '2', name: 'Dr. Michael Chen', specialization: 'Neurologist', hospital: 'Central Medical', consultationFee: 175, availability: 'Mon-Sat' },
        { id: '3', name: 'Dr. Emily Williams', specialization: 'Pediatrician', hospital: 'Children\'s Hospital', consultationFee: 120, availability: 'Mon-Fri' },
      ])
    }
  }

  const fetchAvailableSlots = async () => {
    setSlotsLoading(true)
    setAvailableSlots([])
    try {
      let dateParam = formData.date
      try {
        const d = new Date(formData.date)
        if (!isNaN(d.getTime())) {
          dateParam = d.toISOString().split('T')[0]
        }
      } catch {}

      console.debug('fetchAvailableSlots', formData.doctorId, dateParam)
      const data = await appointmentService.getAvailableSlots(formData.doctorId, dateParam)
      setAvailableSlots(data)
    } catch (err) {
      console.error('failed slots fetch', err)
      // Generate mock time slots
      setAvailableSlots([
        { date: formData.date, time: '09:00' },
        { date: formData.date, time: '10:00' },
        { date: formData.date, time: '11:00' },
        { date: formData.date, time: '14:00' },
        { date: formData.date, time: '15:00' },
        { date: formData.date, time: '16:00' },
      ])
    } finally {
      setSlotsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!isAuthenticated) {
      navigate('/login?redirect=/book-appointment')
      return
    }

    setLoading(true)
    setError('')

    try {
      await appointmentService.createAppointment({
        doctorId: formData.doctorId,
        date: formData.date,
        time: formData.time,
        notes: formData.notes,
      })
      setSuccess(true)
      setTimeout(() => {
        navigate('/appointments')
      }, 2000)
    } catch (err) {
      setError('Failed to book appointment. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Appointment Booked!</h3>
        <p className="text-gray-600">Redirecting to your appointments...</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Doctor Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <User className="w-4 h-4 inline mr-2" />
          Select Doctor
        </label>
        <select
          value={formData.doctorId}
          onChange={(e) => setFormData({ ...formData, doctorId: e.target.value, time: '' })}
          className="input-field"
          required
        >
          <option value="">Choose a doctor...</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} - {doctor.specialization} (${doctor.consultationFee})
            </option>
          ))}
        </select>
      </div>

      {/* Date Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Calendar className="w-4 h-4 inline mr-2" />
          Select Date
        </label>
        <input
          type="date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value, time: '' })}
          min={new Date().toISOString().split('T')[0]}
          className="input-field"
          required
        />
      </div>

      {/* Time Slots */}
      {formData.doctorId && formData.date && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Clock className="w-4 h-4 inline mr-2" />
            Available Time Slots
          </label>
          {slotsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
            </div>
          ) : availableSlots.length === 0 ? (
            <p className="text-gray-500 py-4">No available slots for this date.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {availableSlots.map((slot) => (
                <button
                  key={slot.time}
                  type="button"
                  onClick={() => setFormData({ ...formData, time: slot.time })}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    formData.time === slot.time
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-primary-50'
                  }`}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <FileText className="w-4 h-4 inline mr-2" />
          Additional Notes (Optional)
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
          className="input-field resize-none"
          placeholder="Any symptoms or concerns you'd like to discuss..."
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading || !formData.doctorId || !formData.date || !formData.time}
        className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Booking...
          </>
        ) : (
          'Confirm Appointment'
        )}
      </button>

      {!isAuthenticated && (
        <p className="text-sm text-center text-gray-500">
          You'll need to{' '}
          <Link
            to="/login?redirect=/book-appointment"
            className="text-primary-500 hover:underline"
          >
            log in
          </Link>{' '}
          to complete your booking.
        </p>
      )}
    </form>
  )
}
