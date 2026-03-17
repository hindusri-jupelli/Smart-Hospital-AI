import { useEffect, useState, FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Calendar, Users, Building2 } from "lucide-react"

import { doctorService, Doctor } from "../services/doctorService"
import { hospitalService, Hospital } from "../services/hospitalService"
import { appointmentService, Appointment } from "../services/appointmentService"
import { useAuth } from "../context/AuthContext"

export default function Dashboard() {

  const { user } = useAuth()
  const [doctors,setDoctors] = useState<Doctor[]>([])
  const [hospitals,setHospitals] = useState<Hospital[]>([])
  const [appointments,setAppointments] = useState<Appointment[]>([])
  const [loading,setLoading] = useState(true)

  // emergency navigation
  const navigate = useNavigate()

  // admin helper state
  const [selectedDoctorAppointments, setSelectedDoctorAppointments] = useState<Appointment[] | null>(null)
  const [selectedDoctorName, setSelectedDoctorName] = useState<string>('')

  // form state for admin CRUD operations
  const [hospitalFormVisible, setHospitalFormVisible] = useState(false)
  const [editingHospital, setEditingHospital] = useState<Hospital | null>(null)
  const [hospitalFormData, setHospitalFormData] = useState<Partial<Hospital> & { lng?: number; lat?: number }>({})

  const [doctorFormVisible, setDoctorFormVisible] = useState(false)
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null)
  const [doctorFormData, setDoctorFormData] = useState<Partial<Doctor> & { email?: string; password?: string; hospitalId?: string }>({ slotDuration: 30, workingHours: { start: '09:00', end: '17:00' } })


  useEffect(()=>{

    const loadDashboard = async ()=>{

      try{
        console.debug("loading dashboard for user", user)
        if (user?.role === 'admin') {
          const [doctorsData,hospitalsData,appointmentsData] = await Promise.all([
            doctorService.getAllDoctors(),
            hospitalService.getHospitals(),
            appointmentService.getAllAppointments()
          ])
          setDoctors(doctorsData || [])
          setHospitals(hospitalsData || [])
          // only keep future/upcoming appointments
          setAppointments((appointmentsData || []).filter(a => new Date(a.date) >= new Date()))
        } else if (user?.role === 'doctor') {
          // if backend included a doctorId we can use the dedicated endpoint
          if (user.doctorId) {
            const appts = await appointmentService.getDoctorAppointments(user.doctorId)
            setAppointments(appts || [])
          } else {
            // fallback to filtering by name
            const all = await appointmentService.getAllAppointments()
            const filtered = all.filter(a => a.doctorName === user.name)
            setAppointments((filtered || []).filter(a => new Date(a.date) >= new Date()))
          }
        } else {
          // patient or other
          const appts = await appointmentService.getPatientAppointments(user.id)
          setAppointments((appts || []).filter(a => new Date(a.date) >= new Date()))
        }
      }catch(err){
        console.error(err)
      }finally{
        setLoading(false)
      }

    }

    if (user) loadDashboard()

  },[user])

  /* admin helpers */
  const openHospitalForm = (h?: Hospital) => {
    if (h) {
      setEditingHospital(h)
      const coords = (h as any).location?.coordinates || []
      setHospitalFormData({
        name: h.name,
        address: h.address,
        generalBeds: h.generalBeds,
        icuBeds: h.icuBeds,
        image: h.image,
        phone: h.phone,
        lng: coords[0],
        lat: coords[1]
      })
    } else {
      setEditingHospital(null)
      setHospitalFormData({})
    }
    setHospitalFormVisible(true)
  }

  const closeHospitalForm = () => {
    setHospitalFormVisible(false)
    setHospitalFormData({})
    setEditingHospital(null)
  }

  const submitHospitalForm = async (e: FormEvent) => {
    e.preventDefault()
    try {
      if (editingHospital) {
        if (!editingHospital.id) {
          alert('Cannot update hospital: missing id')
          return
        }
        const payload: any = {
          name: hospitalFormData.name,
          address: hospitalFormData.address,
          generalBeds: hospitalFormData.generalBeds,
          icuBeds: hospitalFormData.icuBeds,
          image: hospitalFormData.image,
          phone: hospitalFormData.phone
        }
        // include location if coordinates supplied (so we don't send undefined)
        if (
          hospitalFormData.lng !== undefined &&
          hospitalFormData.lat !== undefined &&
          !isNaN(hospitalFormData.lng) &&
          !isNaN(hospitalFormData.lat)
        ) {
          payload.location = {
            type: 'Point',
            coordinates: [hospitalFormData.lng, hospitalFormData.lat]
          }
        }
        const updated = await hospitalService.updateHospital(editingHospital.id, payload)
        setHospitals((prev) =>
          prev.map((x) =>
            x.id === updated._id || x.id === updated.id
              ? { ...x, ...updated, id: updated._id || updated.id }
              : x
          )
        )
      } else {
        const payload: any = {
          name: hospitalFormData.name,
          address: hospitalFormData.address,
          generalBeds: hospitalFormData.generalBeds,
          icuBeds: hospitalFormData.icuBeds,
          image: hospitalFormData.image,
          phone: hospitalFormData.phone,
          location: {
            type: 'Point',
            coordinates: [hospitalFormData.lng || 0, hospitalFormData.lat || 0]
          }
        }
        const newHosp = await hospitalService.createHospital(payload)
        setHospitals((prev) => [...prev, newHosp])
      }
      closeHospitalForm()
    } catch (err: any) {
      console.error(err)
      let msg = 'Failed to save hospital'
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

  const deleteHospital = async (id: string) => {
    if (!window.confirm('Remove hospital?')) return
    try {
      await hospitalService.deleteHospital(id)
      setHospitals((prev) => prev.filter((h) => h.id !== id))
    } catch (err) {
      console.error(err)
      alert('Failed to remove hospital')
    }
  }

  const openDoctorForm = (d?: Doctor) => {
    if (d) {
      setEditingDoctor(d)
      setDoctorFormData({
        name: d.name,
        specialization: d.specialization,
        consultationFee: d.consultationFee,
        hospitalId: d.hospitalId || d.hospital,
        image: d.image
      })
    } else {
      setEditingDoctor(null)
      setDoctorFormData({ slotDuration: 30, workingHours: { start: '09:00', end: '17:00' } })
    }
    setDoctorFormVisible(true)
  }

  const closeDoctorForm = () => {
    setDoctorFormVisible(false)
    setDoctorFormData({ slotDuration: 30, workingHours: { start: '09:00', end: '17:00' } })
    setEditingDoctor(null)
  }

  const submitDoctorForm = async (e: FormEvent) => {
    e.preventDefault()
    try {
      if (editingDoctor) {
        const payload: any = {
          name: doctorFormData.name,
          specialization: doctorFormData.specialization,
          consultationFee: doctorFormData.consultationFee,
          image: doctorFormData.image,
          slotDuration: doctorFormData.slotDuration,
          workingHours: doctorFormData.workingHours
        }
        const updated = await doctorService.updateDoctor(editingDoctor.id, payload)
        setDoctors((prev) =>
          prev.map((x) =>
            x.id === updated._id || x.id === updated.id
              ? { ...x, ...updated, id: updated._id || updated.id }
              : x
          )
        )
      } else {
        const payload: any = {
          name: doctorFormData.name,
          email: doctorFormData.email,
          password: doctorFormData.password,
          specialization: doctorFormData.specialization,
          hospital: doctorFormData.hospitalId,
          consultationFee: doctorFormData.consultationFee,
          image: doctorFormData.image,
          slotDuration: doctorFormData.slotDuration,
          workingHours: doctorFormData.workingHours
        }
        const newDoc = await doctorService.createDoctor(payload)
        setDoctors((prev) => [...prev, newDoc])
      }
      closeDoctorForm()
    } catch (err: any) {
      console.error(err)
      let msg = err?.message || 'Failed to save doctor'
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

  const deleteDoctor = async (id: string) => {
    if (!window.confirm('Remove doctor?')) return
    try {
      await doctorService.deleteDoctor(id)
      setDoctors((prev) => prev.filter((d) => d.id !== id))
    } catch (err) {
      console.error(err)
      alert('Failed to remove doctor')
    }
  }

  const updateDoctor = (d: Doctor) => {
    openDoctorForm(d)
  }


  const viewDoctorAppointments = async (doctorId: string, name?: string) => {
    try {
      const appts = await appointmentService.getDoctorAppointments(doctorId)
      setSelectedDoctorAppointments(appts || [])
      setSelectedDoctorName(name || '')
    } catch (err) {
      console.error(err)
      alert('Unable to fetch appointments')
    }
  }


  if(loading){
    return (
      <div className="p-10 text-gray-600">
        Loading dashboard...
      </div>
    )
  }

  return (

    <div className="p-8 space-y-10">

      {/* hospital/doctor forms */}
      {hospitalFormVisible && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <form
            onSubmit={submitHospitalForm}
            className="bg-white rounded-lg p-6 w-full max-w-md space-y-4"
          >
            <h3 className="text-lg font-semibold">
              {editingHospital ? 'Edit Hospital' : 'Add Hospital'}
            </h3>
            <input
              type="text"
              placeholder="Name"
              required
              value={hospitalFormData.name || ''}
              onChange={(e) =>
                setHospitalFormData((s) => ({ ...s, name: e.target.value }))
              }
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Address"
              value={hospitalFormData.address || ''}
              onChange={(e) =>
                setHospitalFormData((s) => ({ ...s, address: e.target.value }))
              }
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={hospitalFormData.image || ''}
              onChange={(e) =>
                setHospitalFormData((s) => ({ ...s, image: e.target.value }))
              }
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="tel"
              placeholder="Phone number"
              value={hospitalFormData.phone || ''}
              onChange={(e) =>
                setHospitalFormData((s) => ({ ...s, phone: e.target.value }))
              }
              className="w-full border rounded px-3 py-2"
            />
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="General beds"
                required
                value={hospitalFormData.generalBeds || ''}
                onChange={(e) =>
                  setHospitalFormData((s) => ({
                    ...s,
                    generalBeds: parseInt(e.target.value, 10)
                  }))
                }
                className="w-full border rounded px-3 py-2"
              />
              <input
                type="number"
                placeholder="ICU beds"
                required
                value={hospitalFormData.icuBeds || ''}
                onChange={(e) =>
                  setHospitalFormData((s) => ({
                    ...s,
                    icuBeds: parseInt(e.target.value, 10)
                  }))
                }
                className="w-full border rounded px-3 py-2"
              />
            </div>
            {/* coordinates (always visible; required when adding) */}
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Longitude"
                value={hospitalFormData.lng || ''}
                onChange={(e) =>
                  setHospitalFormData((s) => ({
                    ...s,
                    lng: parseFloat(e.target.value)
                  }))
                }
                className="w-full border rounded px-3 py-2"
                required={!editingHospital}
              />
              <input
                type="number"
                placeholder="Latitude"
                value={hospitalFormData.lat || ''}
                onChange={(e) =>
                  setHospitalFormData((s) => ({
                    ...s,
                    lat: parseFloat(e.target.value)
                  }))
                }
                className="w-full border rounded px-3 py-2"
                required={!editingHospital}
              />
            </div>
            <div className="flex space-x-2">
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                Save
              </button>
              <button
                type="button"
                onClick={closeHospitalForm}
                className="flex-1 border rounded px-3 py-2"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
      {doctorFormVisible && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <form
            onSubmit={submitDoctorForm}
            className="bg-white rounded-lg p-6 w-full max-w-md space-y-4"
          >
            <h3 className="text-lg font-semibold">
              {editingDoctor ? 'Edit Doctor' : 'Add Doctor'}
            </h3>
            <input
              type="text"
              placeholder="Name"
              required
              value={doctorFormData.name || ''}
              onChange={(e) =>
                setDoctorFormData((s) => ({ ...s, name: e.target.value }))
              }
              className="w-full border rounded px-3 py-2"
            />
            {!editingDoctor && (
              <>
                <input
                  type="email"
                  placeholder="Email"
                  required
                  value={doctorFormData.email || ''}
                  onChange={(e) =>
                    setDoctorFormData((s) => ({ ...s, email: e.target.value }))
                  }
                  className="w-full border rounded px-3 py-2"
                />
                <input
                  type="password"
                  placeholder="Password"
                  required
                  value={doctorFormData.password || ''}
                  onChange={(e) =>
                    setDoctorFormData((s) => ({
                      ...s,
                      password: e.target.value
                    }))
                  }
                  className="w-full border rounded px-3 py-2"
                />
              </>
            )}
            <input
              type="text"
              placeholder="Specialization"
              required
              value={doctorFormData.specialization || ''}
              onChange={(e) =>
                setDoctorFormData((s) => ({
                  ...s,
                  specialization: e.target.value
                }))
              }
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={doctorFormData.image || ''}
              onChange={(e) =>
                setDoctorFormData((s) => ({ ...s, image: e.target.value }))
              }
              className="w-full border rounded px-3 py-2"
            />
            <select
              required
              value={doctorFormData.hospitalId || ''}
              onChange={(e) =>
                setDoctorFormData((s) => ({
                  ...s,
                  hospitalId: e.target.value
                }))
              }
              className="w-full border rounded px-3 py-2"
            >
              <option value="" disabled>
                Select hospital
              </option>
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Consultation fee"
              required
              value={doctorFormData.consultationFee || ''}
              onChange={(e) =>
                setDoctorFormData((s) => ({
                  ...s,
                  consultationFee: parseFloat(e.target.value)
                }))
              }
              className="w-full border rounded px-3 py-2"
            />
            <div className="flex space-x-2">
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                Save
              </button>
              <button
                type="button"
                onClick={closeDoctorForm}
                className="flex-1 border rounded px-3 py-2"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Header */}

      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Dashboard
        </h1>

        <p className="text-gray-500 mt-1">
          Overview of your healthcare activity
        </p>
      </div>

      {/* Stats */}

      <div className="grid md:grid-cols-3 gap-6">
        {user?.role === 'admin' && (
          <>
            <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
              <Users className="text-primary-500 w-8 h-8"/>
              <div>
                <p className="text-gray-500 text-sm">Doctors</p>
                <h2 className="text-2xl font-bold">{doctors.length}</h2>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
              <Building2 className="text-blue-500 w-8 h-8"/>
              <div>
                <p className="text-gray-500 text-sm">Hospitals</p>
                <h2 className="text-2xl font-bold">{hospitals.length}</h2>
              </div>
            </div>
          </>
        )}

        <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
          <Calendar className="text-green-500 w-8 h-8"/>
          <div>
            <p className="text-gray-500 text-sm">
              {user?.role === 'doctor' ? 'My Appointments' : 'Appointments'}
            </p>
            <h2 className="text-2xl font-bold">{appointments.length}</h2>
          </div>
        </div>
      </div>

      {/* Upcoming Appointments */}

      <div className="bg-white rounded-xl shadow p-6">

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">
            Upcoming Appointments
          </h2>

          <Link
            to="/appointments"
            className="text-primary-500 hover:underline text-sm"
          >
            View All
          </Link>
        </div>

        {appointments.length === 0 ? (

          <p className="text-gray-500">
            No appointments booked yet.
          </p>

        ) : (

          <div className="space-y-4">

            {appointments.slice(0,3).map((appointment)=>(
              <div
                key={appointment.id}
                className="border rounded-lg p-4 flex justify-between items-center"
              >

                <div>
                  <p className="font-medium">
                    {appointment.doctorName}
                  </p>

                  <p className="text-sm text-gray-500">
                    {appointment.date} • {appointment.time}
                  </p>
                </div>

                <span className="text-sm bg-green-100 text-green-600 px-3 py-1 rounded-full">
                  {appointment.status}
                </span>

              </div>
            ))}

          </div>

        )}

      </div>
      {user?.role === 'admin' && (
        <div className="mt-10 space-y-10">
          <div>
            <h2 className="text-xl font-semibold mb-3">Manage Hospitals</h2>
            <button
              onClick={() => openHospitalForm()}
              className="btn-primary mb-4"
            >
              Add Hospital
            </button>
            <ul className="space-y-2">
              {hospitals.map((h) => (
                <li
                  key={h.id}
                  className="flex justify-between items-center"
                >
                  <span>{h.name}</span>
                  <span className="flex items-center gap-2">
                    <button
                      onClick={() => openHospitalForm(h)}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteHospital(h.id)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      Remove
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-3">Manage Doctors</h2>
            <button
              onClick={() => openDoctorForm()}
              className="btn-primary mb-4"
            >
              Add Doctor
            </button>
            <ul className="space-y-2">
              {doctors.map((d) => (
                <li
                  key={d.id}
                  className="flex justify-between items-center"
                >
                  <span>{d.name} ({d.specialization})</span>
                  <span className="flex items-center gap-2">
                    <button
                      onClick={() => viewDoctorAppointments(d.id, d.name)}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Appointments
                    </button>
                    <button
                      onClick={() => openDoctorForm(d)}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteDoctor(d.id)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      Remove
                    </button>
                  </span>
                </li>
              ))}
            </ul>
            {selectedDoctorAppointments && (
              <div className="mt-6 bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2">
                  Appointments for {selectedDoctorName}
                </h3>
                <ul className="space-y-1 text-sm">
                  {selectedDoctorAppointments.map((a) => (
                    <li key={a.id}>
                      {a.date} {a.time} – {a.patientName} ({a.status})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Quick Actions */}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <Link
          to="/book-appointment"
          className="bg-primary-500 text-white rounded-xl p-6 hover:bg-primary-600 transition"
        >
          Book Appointment
        </Link>

        <Link
          to="/doctors"
          className="bg-white border rounded-xl p-6 hover:bg-gray-50 transition"
        >
          Find Doctors
        </Link>

        <Link
          to="/hospitals"
          className="bg-white border rounded-xl p-6 hover:bg-gray-50 transition"
        >
          View Hospitals
        </Link>

        <button
          onClick={() => navigate('/emergency')}
          className="bg-red-50 border border-red-200 rounded-xl p-6 w-full text-left"
        >
          Emergency Support
        </button>

      </div>


    </div>
  )
}
