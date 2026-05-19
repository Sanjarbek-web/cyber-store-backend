const Joi = require("joi");

const productValidator = Joi.object({
  name: Joi.string().required(),
  price: Joi.number().required(),
  categoryId: Joi.string().required(),

  description: Joi.string().optional(),
  stock: Joi.number().optional(),
  image: Joi.string().optional(),

  oldPrice: Joi.number().optional(),
  brand: Joi.string().optional(),
  color: Joi.string().optional(),
  memory: Joi.string().optional(),
  rating: Joi.number().optional(),

  isNewArrival: Joi.boolean().optional(),
  isBestSeller: Joi.boolean().optional(),
  isFeatured: Joi.boolean().optional(),
  isDiscount: Joi.boolean().optional(),
});

module.exports = { productValidator };