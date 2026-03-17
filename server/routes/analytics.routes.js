const express = require("express");
const router = express.Router();
const appointmentService = require("../services/appointment.service");
const { protect} = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware")

router.get(
  "/doctor-appointments",
  protect,
  authorize("admin"),
  appointmentService.getDoctorAppointmentCount
);
