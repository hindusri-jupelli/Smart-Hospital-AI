const Joi = require("joi");
const mongoose = require("mongoose");

/* Validate Mongo ObjectId */
const objectId = (value, helpers) => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return helpers.message("Invalid MongoDB ObjectId");
  }
  return value;
};

/* Create Appointment Validation */
exports.createAppointmentSchema = Joi.object({
  doctor: Joi.string().custom(objectId).required(),
  date: Joi.date()
    .greater("now")
    .required()
    .messages({
      "date.greater": "Appointment date must be in the future"
    })
});

/* Update Status Validation */
exports.updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid("pending", "scheduled", "cancelled", "rejected", "completed")
    .required()
});
