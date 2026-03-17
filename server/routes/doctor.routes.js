const express = require("express");
const router = express.Router();

const doctorController = require("../controllers/doctor.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validate.middleware");
const { createDoctorSchema } = require("../validators/doctor.validator");

// ADMIN ONLY
router.post(
  "/",
  protect,
  authorize("admin"),
  validate(createDoctorSchema),
  doctorController.createDoctor
);

router.put("/:id", protect, authorize("admin"), doctorController.updateDoctor);
router.delete("/:id", protect, authorize("admin"), doctorController.deleteDoctor);

// PUBLIC
router.get("/", doctorController.getDoctors);
router.get("/available", doctorController.findAvailable);

module.exports = router;
