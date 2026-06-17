const Joi = require("joi");

// Eslatma: avval bu validator faqat name/price/categoryId/description/stock/image
// qabul qilardi. Shu sabab brand/color/memory kabi maydonlarni yuborganda
// Joi "is not allowed" deb xato berardi. Endi model bilan to'liq mos.
// (multipart/form-data'da hamma qiymat matn keladi; Joi convert qilib beradi.)
const productValidator = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow("", null).optional(),
  price: Joi.number().min(0).required(),
  oldPrice: Joi.number().min(0).allow(null).optional(),
  brand: Joi.string().allow("", null).optional(),
  color: Joi.string().allow("", null).optional(),
  memory: Joi.string().allow("", null).optional(),
  stock: Joi.number().integer().min(0).optional(),
  image: Joi.string().optional(),
  rating: Joi.number().min(0).max(5).optional(),
  categoryId: Joi.string().required(),
  isNewArrival: Joi.boolean().optional(),
  isBestSeller: Joi.boolean().optional(),
  isFeatured: Joi.boolean().optional(),
  isDiscount: Joi.boolean().optional(),
});

module.exports = { productValidator };
