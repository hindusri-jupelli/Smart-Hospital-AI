import { useAuth } from "../context/AuthContext"

export default function Profile() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="container-max section-padding !py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile</h1>
          <p className="text-gray-600 text-lg">Manage your account details</p>
        </div>
      </div>

      <div className="container-max section-padding">
        <div className="bg-white rounded-xl shadow p-6 max-w-md">
          <p className="mb-2">
            <strong>Name:</strong> {user.name}
          </p>
          <p className="mb-2">
            <strong>Email:</strong> {user.email}
          </p>
          {user.role && (
            <p className="mb-2">
              <strong>Role:</strong> {user.role}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
