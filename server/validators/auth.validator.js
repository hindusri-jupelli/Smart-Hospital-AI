const Joi = require("joi");

exports.registerSchema = Joi.object({
  name: Joi.string()
    .min(3)
    .max(50)
    .required(),

  email: Joi.string()
    .email()
    .required(),

  password: Joi.string()
    .min(6)
    .max(30)
    .required(),

  role: Joi.string()
    .valid("patient", "doctor", "admin")
    .optional()
});

exports.loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required(),

  password: Joi.string()
    .required(),

  // role is optional; clients supply it to enforce role-based login
  role: Joi.string().valid("patient", "doctor", "admin").optional()
});
