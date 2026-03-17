import { Routes, Route } from "react-router-dom"

import Home from "./pages/Home"
import Dashboard from "./pages/Dashboard"
import Doctors from "./pages/Doctors"
import Hospitals from "./pages/Hospitals"
import Emergency from "./pages/Emergency"
import BookAppointment from "./pages/BookAppointment"
import Appointments from "./pages/Appointments"
import Profile from "./pages/Profile"
import Login from "./pages/Login"
import Register from "./pages/Register"

import ProtectedRoute from "./components/ProtectedRoute"

export default function AppRoutes() {

  return (
    <Routes>

      <Route path="/" element={<Home />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route path="/doctors" element={<Doctors />} />

      <Route path="/hospitals" element={<Hospitals />} />
      <Route path="/emergency" element={<Emergency />} />

      <Route
        path="/book-appointment"
        element={
          <ProtectedRoute roles="patient">
            <BookAppointment />
          </ProtectedRoute>
        }
      />

      <Route
        path="/appointments"
        element={
          <ProtectedRoute>
            <Appointments />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

    </Routes>
  )
}