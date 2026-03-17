const express = require("express");
const router = express.Router();
const appointmentController = require("../controllers/appointment.controller");
const { protect} = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");

const { validate } = require("../middleware/validate.middleware");
const {
  createAppointmentSchema,
  updateStatusSchema
} = require("../validators/appointment.validator");

router.post(
  "/",
  protect,
  authorize("patient"),
  validate(createAppointmentSchema),
  appointmentController.createAppointment
);

router.get(
  "/",
  protect,
  authorize("admin"),
  appointmentController.getAppointments
);

router.get(
  "/doctor/:id",
  protect,
  authorize("doctor","admin"),
  appointmentController.getDoctorAppointments
);

router.get(
  "/patient/:id",
  protect,
  authorize("patient"),
  appointmentController.getPatientAppointments
);

router.patch(
  "/:id/status",
  protect,
  authorize("patient","doctor","admin"),
  validate(updateStatusSchema),
  appointmentController.updateAppointmentStatus
);


router.get(
  "/available-slots",
  appointmentController.getAvailableSlots
);




module.exports = router;
