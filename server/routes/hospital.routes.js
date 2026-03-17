const express = require("express");
const router = express.Router();
const hospitalController = require("../controllers/hospital.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validate.middleware");
const { createHospitalSchema, updateHospitalSchema } = require("../validators/hospital.validator");

router.post(
  "/",
  protect,
  authorize("admin"),
  validate(createHospitalSchema),
  hospitalController.createHospital
);

router.get("/", hospitalController.getHospitals);
router.get("/nearby", hospitalController.findNearby);
router.get("/available-icu", hospitalController.availableICU);


router.get("/:id", hospitalController.getHospital);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  validate(updateHospitalSchema),
  hospitalController.updateHospital
);
router.delete("/:id", protect, authorize("admin"), hospitalController.deleteHospital);

module.exports = router;
