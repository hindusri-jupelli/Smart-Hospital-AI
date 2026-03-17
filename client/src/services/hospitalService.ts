import api from "./api"
export interface Hospital {
  id: string
  name: string
  icuBeds: number
  generalBeds: number
  address: string
  image?: string
  phone?: string
}
export const hospitalService = {

  async getHospitals() {
    const res = await api.get("/hospitals")
    const raw = res.data?.data || []
    return raw.map((h: any) => ({ ...h, id: h._id || h.id }))
  },

  // alias for compatibility with pages
  async getAllHospitals() {
    return this.getHospitals()
  },

  async getNearby(lng: number, lat: number, radius: number = 5) {
    // backend will default radius if not provided but include for clarity
    const res = await api.get(
      `/hospitals/nearby?lng=${lng}&lat=${lat}&radius=${radius}`
    )
    const raw = res.data?.data || []
    return raw.map((h: any) => ({ ...h, id: h._id || h.id }))
  },

  async getAvailableICU() {
    const res = await api.get("/hospitals/available-icu")
    const raw = res.data?.data || []
    return raw.map((h: any) => ({ ...h, id: h._id || h.id }))
  },

  // admin helpers
  async createHospital(data: any) {
    const res = await api.post('/hospitals', data)
    const h = res.data?.data
    // normalize id like other endpoints
    if (h) {
      h.id = h._id || h.id
    }
    return h
  },

  async deleteHospital(id: string) {
    const res = await api.delete(`/hospitals/${id}`)
    return res.data?.success
  },

  async updateHospital(id: string, data: any) {
    const res = await api.put(`/hospitals/${id}`, data)
    const h = res.data?.data
    if (h) {
      h.id = h._id || h.id
    }
    return h
  }

}