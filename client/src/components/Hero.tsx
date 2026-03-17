import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, Shield, Clock } from 'lucide-react'

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-primary-50/30">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-40">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary-100 rounded-full blur-3xl" />
      </div>

      <div className="relative container-max section-padding">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Shield className="w-4 h-4" />
              Trusted by 10,000+ patients
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
              Care You Can{' '}
              <span className="text-primary-500">Believe In</span>
            </h1>

            <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto lg:mx-0">
              Experience world-class healthcare with our AI-powered platform. 
              Book appointments, find specialists, and manage your health journey 
              all in one place.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link to="/register" className="btn-primary flex items-center justify-center gap-2">
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/book-appointment" className="btn-secondary flex items-center justify-center gap-2">
                <Calendar className="w-5 h-5" />
                Book Appointment
              </Link>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-gray-200">
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-primary-500">50+</div>
                <div className="text-sm text-gray-600">Specialist Doctors</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-primary-500">10K+</div>
                <div className="text-sm text-gray-600">Happy Patients</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-primary-500">15+</div>
                <div className="text-sm text-gray-600">Partner Hospitals</div>
              </div>
            </div>
          </div>

          {/* Image / Illustration */}
          <div className="relative">
            <div className="relative z-10">
              <img
                src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=800&q=80"
                alt="Medical team"
                className="w-full rounded-3xl shadow-2xl"
              />
              
              {/* Floating Card */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">24/7 Available</div>
                  <div className="text-xs text-gray-500">Emergency Services</div>
                </div>
              </div>

              {/* Floating Card 2 */}
              <div className="absolute -top-6 -right-6 bg-white rounded-2xl shadow-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex -space-x-2">
                    <img
                      src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=100&q=80"
                      alt="Doctor"
                      className="w-8 h-8 rounded-full border-2 border-white"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=100&q=80"
                      alt="Doctor"
                      className="w-8 h-8 rounded-full border-2 border-white"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=100&q=80"
                      alt="Doctor"
                      className="w-8 h-8 rounded-full border-2 border-white"
                    />
                  </div>
                </div>
                <div className="text-sm font-semibold text-gray-900">Expert Doctors</div>
                <div className="text-xs text-gray-500">Board Certified</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
