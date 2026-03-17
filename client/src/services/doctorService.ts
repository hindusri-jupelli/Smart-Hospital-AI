import api from './api'

export interface Doctor {
  id: string
  name: string
  specialization: string
  hospital: string
  consultationFee: number
  availability: string
  image?: string
  rating?: number
  experience?: number
}

export interface Doctor {
  id: string
  name: string
  specialization: string
  hospital: string
  hospitalId?: string
  consultationFee: number
  availability: string
  image?: string
  rating?: number
  experience?: number
}

export const doctorService = {
  async getAllDoctors(): Promise<Doctor[]> {
    const response = await api.get('/doctors')
    const raw = response.data?.data || []
    // map _id to id (as string) for each doctor and normalize hospital
    return raw.map((d: any) => {
      const hospObj = d.hospital && typeof d.hospital === 'object' ? d.hospital : null
      const hospitalName = hospObj ? (hospObj.name || hospObj.id) : d.hospital
      const hospitalId = hospObj ? (hospObj._id || hospObj.id) : d.hospital
      return {
        ...d,
        id: (d._id || d.id || '').toString(),
        hospital: hospitalName,
        hospitalId: hospitalId && hospitalId.toString(),
      }
    })
  },

  async getAvailableDoctors(): Promise<Doctor[]> {
    const response = await api.get('/doctors/available')
    const raw = response.data?.data || []
    return raw.map((d: any) => {
      const hospObj = d.hospital && typeof d.hospital === 'object' ? d.hospital : null
      const hospitalName = hospObj ? (hospObj.name || hospObj.id) : d.hospital
      const hospitalId = hospObj ? (hospObj._id || hospObj.id) : d.hospital
      return {
        ...d,
        id: (d._id || d.id || '').toString(),
        hospital: hospitalName,
        hospitalId: hospitalId && hospitalId.toString(),
      }
    })
  },

  async getDoctorById(id: string): Promise<Doctor> {
    const response = await api.get(`/doctors/${id}`)
    const doc = response.data?.data || response.data
    if (doc && doc._id) {
      return { ...doc, id: doc._id }
    }
    return doc
  },

  // admin helpers
  async createDoctor(data: any) {
    const res = await api.post('/doctors', data)
    const d = res.data?.data
    if (d) {
      d.id = d._id || d.id
    }
    return d
  },

  async deleteDoctor(id: string) {
    const res = await api.delete(`/doctors/${id}`)
    return res.data?.success
  },

  async updateDoctor(id: string, data: any) {
    const res = await api.put(`/doctors/${id}`, data)
    const d = res.data?.data
    if (d) {
      d.id = d._id || d.id
    }
    return d
  },

  // symptom-based recommendation
  async recommend(symptoms: string) {
    const res = await api.post('/recommendations', { symptoms })
    return res.data?.data?.specialization
  }
}
