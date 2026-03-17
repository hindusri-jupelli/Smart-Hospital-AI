import api from "./api"

export interface AvailableSlot {
  date: string
  time: string
}

export interface Appointment {
  id: string
  doctorName: string
  patientName: string
  date: string
  time: string
  status: 'pending' | 'scheduled' | 'cancelled' | 'rejected' | 'completed' | string
}

export const appointmentService = {

  async createAppointment(data: any) {
    // expected data: { doctorId, date, time, notes }
    const payload: any = {}
    if (data.doctorId) payload.doctor = data.doctorId
    if (data.date && data.time) {
      // combine into ISO string so backend can calculate slot
      payload.date = new Date(`${data.date}T${data.time}`)
    } else if (data.date) {
      payload.date = data.date
    }
    // include additional fields (notes) even if backend ignores
    if (data.notes) payload.notes = data.notes

    const res = await api.post("/appointments", payload)
    const item = res.data?.data
    if (item && item._id) {
      item.id = item._id
    }
    return item
  },

  async getAllAppointments() {
    const res = await api.get("/appointments")
    const raw = res.data?.data || []
    return raw.map((a: any) => {
      const dateObj = new Date(a.date)
      const formattedDate = dateObj.toLocaleDateString()
      const formattedTime = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      const status = a.status === 'confirmed' ? 'scheduled' : a.status
      return {
        ...a,
        id: a._id || a.id,
        date: formattedDate,
        time: formattedTime,
        doctorName: a.doctor?.name || a.doctorName || '',
        patientName: a.patient?.name || a.patientName || '',
        status,
      }
    })
  },

  async getDoctorAppointments(id: string) {
    const res = await api.get(`/appointments/doctor/${id}`)
    const raw = res.data?.data || []
    return raw.map((a: any) => {
      const dateObj = new Date(a.date)
      const formattedDate = dateObj.toLocaleDateString()
      const formattedTime = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      const status = a.status === 'confirmed' ? 'scheduled' : a.status
      return {
        ...a,
        id: a._id || a.id,
        date: formattedDate,
        time: formattedTime,
        doctorName: a.doctor?.name || a.doctorName || '',
        patientName: a.patient?.name || a.patientName || '',
        status,
      }
    })
  },

  async getPatientAppointments(id: string) {
    const res = await api.get(`/appointments/patient/${id}`)
    const raw = res.data?.data || []
    return raw.map((a: any) => {
      const dateObj = new Date(a.date)
      const formattedDate = dateObj.toLocaleDateString()
      const formattedTime = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      const status = a.status === 'confirmed' ? 'scheduled' : a.status
      return {
        ...a,
        id: a._id || a.id,
        date: formattedDate,
        time: formattedTime,
        doctorName: a.doctor?.name || a.doctorName || '',
        patientName: a.patient?.name || a.patientName || '',
        status,
      }
    })
  },

  async updateAppointmentStatus(id: string, status: string) {
    const res = await api.patch(`/appointments/${id}/status`, { status })
    const item = res.data?.data
    if (item && item._id) {
      item.id = item._id
    }
    return item
  },

  async getAvailableSlots(doctorId: string, date: string) {
    // normalize date to ISO YYYY-MM-DD to satisfy backend parsing
    let dateParam = date
    try {
      const d = new Date(date)
      if (!isNaN(d.getTime())) {
        dateParam = d.toISOString().split('T')[0]
      }
    } catch {}
    const res = await api.get(
      `/appointments/available-slots?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(dateParam)}`
    )
    const raw = res.data?.data || []
    // backend returns array of ISO strings so convert to {date,time}
    return raw.map((slot: any) => {
      const iso = new Date(slot)
      const dateStr = iso.toISOString().split('T')[0]
      const timeStr = iso.toTimeString().split(' ')[0].slice(0,5) // HH:MM
      return { date: dateStr, time: timeStr }
    })
  }

}