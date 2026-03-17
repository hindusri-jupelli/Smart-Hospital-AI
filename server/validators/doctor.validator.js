const Joi = require("joi");

exports.createDoctorSchema = Joi.object({
  name: Joi.string().required(),

  specialization: Joi.string().required(),

  hospital: Joi.alternatives()
    .try(
      Joi.string().length(24).hex(), // object id
      Joi.string() // or plain name
    )
    .required(),

  consultationFee: Joi.number()
    .min(0)
    .required(),

  available: Joi.boolean().default(true),

  slotDuration: Joi.number()
    .valid(15, 30, 45, 60)
    .required(),

  image: Joi.string().uri().optional(),

  workingHours: Joi.object({
    start: Joi.string()
      .pattern(/^([0-1]\d|2[0-3]):([0-5]\d)$/)
      .required(),

    end: Joi.string()
      .pattern(/^([0-1]\d|2[0-3]):([0-5]\d)$/)
      .required()
  }).required(),

  // credentials for the auth user (admin only)
  email: Joi.string().email().optional(),
  password: Joi.string().min(6).optional()
});
