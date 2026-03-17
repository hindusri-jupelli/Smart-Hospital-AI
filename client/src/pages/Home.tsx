import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Users, Award, Building2, Clock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Hero from '../components/Hero'
import DoctorCard from '../components/DoctorCard'
import HospitalCard from '../components/HospitalCard'
import { doctorService, Doctor } from '../services/doctorService'
import { hospitalService, Hospital } from '../services/hospitalService'

const stats = [
  { icon: Users, value: '10,000+', label: 'Patients Served', color: 'text-primary-500' },
  { icon: Award, value: '15+', label: 'Years Experience', color: 'text-yellow-500' },
  { icon: Building2, value: '20+', label: 'Partner Hospitals', color: 'text-blue-500' },
  { icon: Clock, value: '24/7', label: 'Emergency Support', color: 'text-green-500' },
]

export default function Home() {
  const { isAuthenticated } = useAuth()
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [doctorsData, hospitalsData] = await Promise.all([
        doctorService.getAllDoctors(),
        hospitalService.getHospitals(),
      ])
      setDoctors(doctorsData.slice(0, 4))
      setHospitals(hospitalsData.slice(0, 3))
    } catch {
      // Use mock data if API fails
      setDoctors([
        { id: '1', name: 'Dr. Sarah Johnson', specialization: 'Cardiologist', hospital: 'City Hospital', consultationFee: 150, availability: 'Mon-Fri 9AM-5PM' },
        { id: '2', name: 'Dr. Michael Chen', specialization: 'Neurologist', hospital: 'Central Medical', consultationFee: 175, availability: 'Mon-Sat 10AM-6PM' },
        { id: '3', name: 'Dr. Emily Williams', specialization: 'Pediatrician', hospital: "Children's Hospital", consultationFee: 120, availability: 'Mon-Fri 8AM-4PM' },
        { id: '4', name: 'Dr. James Anderson', specialization: 'Orthopedist', hospital: 'Metro Health Center', consultationFee: 160, availability: 'Tue-Sat 9AM-5PM' },
      ])
      setHospitals([
        { id: '1', name: 'City General Hospital', icuBeds: 50, generalBeds: 200, address: '123 Medical Center Drive' },
        { id: '2', name: 'Central Medical Center', icuBeds: 35, generalBeds: 150, address: '456 Health Avenue' },
        { id: '3', name: 'Metro Health Institute', icuBeds: 40, generalBeds: 180, address: '789 Care Street' },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Hero Section */}
      <Hero />

      {/* Statistics Section */}
      <section className="bg-white section-padding">
        <div className="container-max">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-2xl bg-gray-50 hover:bg-primary-50 transition-colors"
              >
                <div className={`w-12 h-12 ${stat.color} bg-white rounded-xl flex items-center justify-center mx-auto mb-4 shadow-sm`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-gray-600 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors Preview Section */}
      <section className="bg-gray-50 section-padding">
        <div className="container-max">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Our Expert Doctors</h2>
              <p className="text-gray-600">
                Meet our team of certified healthcare professionals
              </p>
            </div>
            <Link
              to="/doctors"
              className="flex items-center gap-2 text-primary-500 font-medium hover:text-primary-600 transition-colors"
            >
              View All Doctors
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-56 bg-gray-200 rounded-t-2xl" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="h-10 bg-gray-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Hospitals Preview Section */}
      <section className="bg-white section-padding">
        <div className="container-max">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Partner Hospitals</h2>
              <p className="text-gray-600">
                World-class facilities for your healthcare needs
              </p>
            </div>
            <Link
              to="/hospitals"
              className="flex items-center gap-2 text-primary-500 font-medium hover:text-primary-600 transition-colors"
            >
              View All Hospitals
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-t-2xl" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {hospitals.map((hospital) => (
                <HospitalCard key={hospital.id} hospital={hospital} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-500 section-padding">
        <div className="container-max text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to Take Control of Your Health?
          </h2>
          <p className="text-primary-100 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of patients who trust Smart Hospital AI for their healthcare needs.
            Book your first appointment today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/book-appointment"
              className="bg-white text-primary-500 px-8 py-3 rounded-lg font-medium hover:bg-primary-50 transition-colors"
            >
              Book Appointment
            </Link>
            {!isAuthenticated ? (
              <Link
                to="/register"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-medium hover:bg-white/10 transition-colors"
              >
                Create Account
              </Link>
            ) : (
              <Link
                to="/dashboard"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-medium hover:bg-white/10 transition-colors"
              >
                Dashboard
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 section-padding !py-12">
        <div className="container-max">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <h3 className="text-white font-semibold mb-4">Smart Hospital AI</h3>
              <p className="text-sm">
                Your trusted partner in healthcare. Providing world-class medical services with cutting-edge technology.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/doctors" className="hover:text-white transition-colors">Find Doctors</Link></li>
                <li><Link to="/hospitals" className="hover:text-white transition-colors">Our Hospitals</Link></li>
                <li><Link to="/book-appointment" className="hover:text-white transition-colors">Book Appointment</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Emergency</h4>
              <p className="text-sm mb-2">24/7 Emergency Line</p>
              <p className="text-white text-lg font-semibold">1-800-HEALTH</p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2024 Smart Hospital AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
