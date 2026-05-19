const Joi = require("joi");

const addressValidator = Joi.object({
  region: Joi.string().required(),
  city: Joi.string().required(),
  street: Joi.string().required(),
  phone: Joi.string().optional()
});


const shippingValidator = Joi.object({
  name: Joi.string().required(),       
  price: Joi.number().min(0).required(), 
  duration: Joi.string().optional()    
});

module.exports = { addressValidator, shippingValidator };