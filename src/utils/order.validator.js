  const Joi = require("joi");

  const orderValidator = Joi.object({
    addressId: Joi.string().required(),
    shippingMethodId: Joi.string().required()
  });

  module.exports = { orderValidator }; 