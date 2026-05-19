const Joi = require("joi");

const cartValidator = Joi.object({
  productId: Joi.string().required(),
  quantity: Joi.number().min(1).optional() 
});

module.exports = { cartValidator };