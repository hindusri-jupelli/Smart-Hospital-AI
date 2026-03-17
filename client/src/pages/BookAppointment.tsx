import { Calendar, Clock, Shield } from 'lucide-react'
import AppointmentForm from '../components/AppointmentForm'

const features = [
  {
    icon: Calendar,
    title: 'Easy Scheduling',
    description: 'Book appointments with just a few clicks',
  },
  {
    icon: Clock,
    title: 'Instant Confirmation',
    description: 'Get immediate confirmation of your booking',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Your health information is always protected',
  },
]

export default function BookAppointment() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-500 to-primary-600 text-white">
        <div className="container-max section-padding !py-16">
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="text-3xl lg:text-4xl font-bold mb-4">
              Book Your Appointment
            </h1>
            <p className="text-primary-100 text-lg">
              Schedule a consultation with our expert doctors. Quick, easy, and secure.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container-max section-padding">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:p-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Appointment Details
              </h2>
              <AppointmentForm />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Features */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Why Book With Us?
              </h3>
              <div className="space-y-4">
                {features.map((feature, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{feature.title}</h4>
                      <p className="text-sm text-gray-600">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Help Box */}
            <div className="bg-primary-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Need Help?
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                Our support team is available 24/7 to assist you with booking your appointment.
              </p>
              <div className="space-y-2">
                <a
                  href="tel:1-800-HEALTH"
                  className="block text-primary-600 font-medium hover:text-primary-700"
                >
                  1-800-HEALTH
                </a>
                <a
                  href="mailto:support@smarthospital.ai"
                  className="block text-primary-600 font-medium hover:text-primary-700"
                >
                  support@smarthospital.ai
                </a>
              </div>
            </div>

            {/* Insurance Note */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Insurance Accepted
              </h3>
              <p className="text-gray-600 text-sm">
                We accept most major insurance plans. Please bring your insurance card to your appointment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
