import { Building2, Bed, Activity, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Hospital } from '../services/hospitalService'

interface HospitalCardProps {
  hospital: Hospital
}

const hospitalImages = [
  'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=400&q=80',
]

export default function HospitalCard({ hospital }: HospitalCardProps) {
  const imageIndex = (() => {
    const id = hospital.id || ''
    const num = Number(id)
    if (!isNaN(num)) return num % hospitalImages.length
    const sum = id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
    return sum % hospitalImages.length
  })()
  const image = hospital.image || hospitalImages[imageIndex]

  return (
    <div className="card overflow-hidden group">
      <div className="relative">
        <img
          src={image}
          alt={hospital.name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-4 left-4 bg-primary-500 text-white px-3 py-1 rounded-full text-sm font-medium">
          <div className="flex items-center gap-1">
            <Building2 className="w-4 h-4" />
            Hospital
          </div>
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">{hospital.name}</h3>

        {hospital.address && (
          <p className="text-gray-600 text-sm mb-4">{hospital.address}</p>
        )}

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-primary-50 rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-primary-600 mb-1">
              <Activity className="w-4 h-4" />
              <span className="font-semibold">{hospital.icuBeds}</span>
            </div>
            <div className="text-xs text-gray-600">ICU Beds</div>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-gray-700 mb-1">
              <Bed className="w-4 h-4" />
              <span className="font-semibold">{hospital.generalBeds}</span>
            </div>
            <div className="text-xs text-gray-600">General Beds</div>
          </div>
        </div>

        {hospital.phone && (
          <a
            href={`tel:${hospital.phone}`}
            className="flex items-center justify-center gap-2 w-full bg-gray-100 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            <Phone className="w-4 h-4" />
            Contact Hospital
          </a>
        )}
        <Link
          to={`/doctors?hospital=${hospital.id}`}
          className="mt-3 block w-full text-center bg-primary-500 text-white py-2.5 rounded-lg font-medium hover:bg-primary-600 transition-colors"
        >
          View Doctors
        </Link>
      </div>
    </div>
  )
}
