const Joi = require('joi');

const locationSchema = Joi.object({
  type: Joi.string().valid('Point').required(),
  coordinates: Joi.array().length(2).items(Joi.number()).required()
});

exports.createHospitalSchema = Joi.object({
  name: Joi.string().required(),
  address: Joi.string().optional(),
  generalBeds: Joi.number().min(0).required(),
  icuBeds: Joi.number().min(0).required(),
  phone: Joi.string().optional(),
  image: Joi.string().uri().optional(),
  location: locationSchema.required()
});

exports.updateHospitalSchema = Joi.object({
  name: Joi.string().optional(),
  address: Joi.string().optional(),
  generalBeds: Joi.number().min(0).optional(),
  icuBeds: Joi.number().min(0).optional(),
  phone: Joi.string().optional(),
  image: Joi.string().uri().optional(),
  location: locationSchema.optional()
});
