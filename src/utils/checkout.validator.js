const Joi = require("joi");

const addressValidator = Joi.object({
  region: Joi.string().required(),
  city: Joi.string().required(),
  street: Joi.string().required(),
  phone: Joi.string().optional(),
  isDefault: Joi.boolean().optional(),
});

const shippingValidator = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow("", null).optional(),
  price: Joi.number().min(0).required(),
  // Model maydoni "estimatedDays" (avval xato bilan "duration" yozilgan edi)
  estimatedDays: Joi.string().allow("", null).optional(),
});

module.exports = { addressValidator, shippingValidator };
