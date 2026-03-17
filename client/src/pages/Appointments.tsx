import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Calendar, Clock, User, Loader2, AlertCircle, CheckCircle, XCircle, Plus } from 'lucide-react'
import { appointmentService, Appointment } from '../services/appointmentService'
import { useAuth } from '../context/AuthContext'

const statusStyles = {
  pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: Clock },
  scheduled: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle },
  rejected: { bg: 'bg-red-100', text: 'text-red-700', icon: XCircle },
  cancelled: { bg: 'bg-red-100', text: 'text-red-700', icon: XCircle },
  completed: { bg: 'bg-blue-100', text: 'text-blue-700', icon: CheckCircle },
}

export default function Appointments() {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/appointments')
      return
    }
    fetchAppointments()
  }, [isAuthenticated, navigate, user])

  const fetchAppointments = async () => {
    try {
      let data: Appointment[] = []
      if (user?.role === 'doctor') {
        // doctorId returned from backend or stored in user object
        const docId = user.doctorId || user.id
        data = await appointmentService.getDoctorAppointments(docId)
      } else if (user?.role === 'patient') {
        data = await appointmentService.getPatientAppointments(user.id)
      } else {
        // admin or other roles see everything
        data = await appointmentService.getAllAppointments()
      }
      setAppointments(data)
    } catch {
      // Use mock data if API fails
      setAppointments([
        {
          id: '1',
          patientId: '1',
          patientName: user?.name || 'John Doe',
          doctorId: '1',
          doctorName: 'Dr. Sarah Johnson',
          date: '2024-12-20',
          time: '10:00',
          status: 'scheduled',
        },
        {
          id: '2',
          patientId: '1',
          patientName: user?.name || 'John Doe',
          doctorId: '2',
          doctorName: 'Dr. Michael Chen',
          date: '2024-12-22',
          time: '14:00',
          status: 'pending',
        },
        {
          id: '3',
          patientId: '1',
          patientName: user?.name || 'John Doe',
          doctorId: '3',
          doctorName: 'Dr. Emily Williams',
          date: '2024-12-15',
          time: '09:00',
          status: 'completed',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return
    }

    setCancellingId(id)
    try {
      await appointmentService.updateAppointmentStatus(id, 'cancelled')
      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === id ? { ...apt, status: 'cancelled' } : apt
        )
      )
    } catch (error) {
      console.error('Failed to cancel appointment:', error)
      alert('Failed to cancel appointment. Please try again.')
    } finally {
      setCancellingId(null)
    }
  }

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const updated = await appointmentService.updateAppointmentStatus(id, status)
      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === id ? { ...apt, status } : apt
        )
      )
    } catch (err: any) {
      console.error('Status change failed', err)
      let msg = 'Failed to update status'
      if (err?.response?.data) {
        if (err.response.data.message) {
          msg = err.response.data.message
        } else if (err.response.data.errors) {
          msg = err.response.data.errors.join('; ')
        }
      }
      alert(msg)
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="container-max section-padding !py-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                My Appointments
              </h1>
              <p className="text-gray-600 text-lg">
                Manage and track your upcoming consultations
              </p>
            </div>
            {user?.role === 'patient' && (
              <Link
                to="/book-appointment"
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Book New Appointment
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Appointments List */}
      <div className="container-max section-padding">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="text-gray-400 mb-4">
              <Calendar className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No appointments yet
            </h3>
            <p className="text-gray-600 mb-6">
              Book your first appointment with one of our expert doctors
            </p>
            <Link to="/book-appointment" className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Book Appointment
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => {
              const status = statusStyles[appointment.status] || statusStyles.pending
              const StatusIcon = status.icon
              const isPast = new Date(appointment.date) < new Date()
              const canCancel = !isPast && appointment.status !== 'cancelled' && appointment.status !== 'completed'

              return (
                <div
                  key={appointment.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Appointment Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${status.bg} ${status.text}`}>
                          <StatusIcon className="w-4 h-4" />
                          <span className="capitalize">{appointment.status}</span>
                        </div>
                        {isPast && appointment.status !== 'cancelled' && (
                          <span className="text-sm text-gray-500">Past appointment</span>
                        )}
                      </div>

                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {appointment.doctorName}
                      </h3>

                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          {formatDate(appointment.date)}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          {appointment.time}
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          {appointment.patientName}
                        </div>
                      </div>

                      {appointment.notes && (
                        <p className="mt-3 text-sm text-gray-500 bg-gray-50 px-4 py-2 rounded-lg">
                          {appointment.notes}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      {user?.role === 'doctor' && appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(appointment.id, 'scheduled')}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-green-600 bg-green-50 hover:bg-green-100 font-medium transition-colors"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Accept
                          </button>
                          <button
                            onClick={() => handleStatusChange(appointment.id, 'rejected')}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 font-medium transition-colors"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      )}

                      {canCancel && (
                        <button
                          onClick={() => handleCancel(appointment.id)}
                          disabled={cancellingId === appointment.id}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 font-medium transition-colors disabled:opacity-50"
                        >
                          {cancellingId === appointment.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Info Box */}
        {appointments.length > 0 && (
          <div className="mt-8 bg-primary-50 rounded-2xl p-6 flex gap-4">
            <AlertCircle className="w-6 h-6 text-primary-600 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-gray-900 mb-1">Appointment Reminders</h4>
              <p className="text-sm text-gray-600">
                You will receive an email and SMS reminder 24 hours before your scheduled appointment.
                Please arrive 15 minutes early to complete any necessary paperwork.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
