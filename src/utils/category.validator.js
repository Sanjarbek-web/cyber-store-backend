const Joi = require("joi");

const categoryValidator = Joi.object({
  name: Joi.string().min(2).required(),
  description: Joi.string().optional() 
});

module.exports = { categoryValidator };