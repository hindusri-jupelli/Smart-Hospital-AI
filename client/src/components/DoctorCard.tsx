import { Link } from 'react-router-dom'
import { Star, MapPin, Clock, DollarSign } from 'lucide-react'
import { Doctor } from '../services/doctorService'

interface DoctorCardProps {
  doctor: Doctor
}

const doctorImages = [
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
]

export default function DoctorCard({ doctor }: DoctorCardProps) {
  // calculate a stable index even when id is a Mongo hex string
  const imageIndex = (() => {
    const id = doctor.id || ''
    // try numeric
    const num = Number(id)
    if (!isNaN(num)) return num % doctorImages.length
    // fallback: sum char codes
    const sum = id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
    return sum % doctorImages.length
  })()
  const image = doctor.image || doctorImages[imageIndex]
  const rating = doctor.rating || 4.5 + Math.random() * 0.5

  return (
    <div className="card overflow-hidden group">
      <div className="relative">
        <img
          src={image}
          alt={doctor.name}
          className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <span className="text-sm font-medium text-gray-700">{rating.toFixed(1)}</span>
        </div>
      </div>

      <div className="p-5">
        <div className="mb-3">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{doctor.name}</h3>
          <p className="text-primary-500 font-medium text-sm">{doctor.specialization}</p>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <MapPin className="w-4 h-4 text-gray-400" />
            <span>{doctor.hospital}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <Clock className="w-4 h-4 text-gray-400" />
            <span>{doctor.availability}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <DollarSign className="w-4 h-4 text-gray-400" />
            <span>${doctor.consultationFee} consultation</span>
          </div>
        </div>

        <Link
          to={`/book-appointment?doctor=${doctor.id}`}
          className="block w-full text-center bg-primary-500 text-white py-2.5 rounded-lg font-medium hover:bg-primary-600 transition-colors"
        >
          Book Appointment
        </Link>
      </div>
    </div>
  )
}
