const { Op } = require("sequelize");
const logger = require("../lib/winston.service");
const { productModel, categoryModel } = require("../models");
const { productValidator } = require("../utils/product.validator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

module.exports = {
  async CREATE_PRODUCT(req, res) {
    try {
      const product = req.body;
      if (req.file) {
        product.image = "/uploads/" + req.file.filename;
      }

      await productValidator.validateAsync(product);

      const findCategory = await categoryModel.findOne({
        where: { id: product.categoryId },
      });
      if (!findCategory) throw new ClientError("Bunday kategoriya mavjud emas!", 404);

      const newProduct = await productModel.create(product);
      logger.info(
        `Admin yangi mahsulot qo'shdi: ${newProduct.name} | Narxi: ${newProduct.price}`
      );
      return res.status(201).json({
        message: "Mahsulot muvaffaqiyatli yaratildi!",
        status: 201,
        product: newProduct,
      });
    } catch (error) {
      logger.error(`Mahsulot yaratishda xato: ${error.message}`);
      return globalError(error, res);
    }
  },

  // Pagination + filtr + qidiruv qo'llab-quvvatlaydi.
  // Misol: GET /api/product/all?page=1&limit=10&search=iphone&categoryId=...&minPrice=100&maxPrice=900&sort=price&order=ASC
  async GET_ALL_PRODUCTS(req, res) {
    try {
      const page = Math.max(parseInt(req.query.page) || 1, 1);
      const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
      const offset = (page - 1) * limit;

      const { search, categoryId, minPrice, maxPrice } = req.query;

      const where = {};
      if (search) where.name = { [Op.iLike]: `%${search}%` };
      if (categoryId) where.categoryId = categoryId;
      if (minPrice || maxPrice) {
        where.price = {};
        if (minPrice) where.price[Op.gte] = Number(minPrice);
        if (maxPrice) where.price[Op.lte] = Number(maxPrice);
      }

      // Faqat ruxsat etilgan ustunlar bo'yicha saralash (SQL injection'dan himoya)
      const allowedSort = ["createdAt", "price", "name", "rating"];
      const sort = allowedSort.includes(req.query.sort) ? req.query.sort : "createdAt";
      const order = req.query.order === "ASC" ? "ASC" : "DESC";

      const { count, rows } = await productModel.findAndCountAll({
        where,
        limit,
        offset,
        order: [[sort, order]],
      });

      return res.status(200).json({
        message: "Mahsulotlar ro'yxati",
        status: 200,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        },
        products: rows,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_ONE_PRODUCT(req, res) {
    try {
      const { id } = req.params;
      const product = await productModel.findOne({
        where: { id },
        include: [{ model: categoryModel }],
      });

      if (!product) throw new ClientError("Mahsulot topilmadi!", 404);

      return res.status(200).json({
        message: "Mahsulot topildi",
        status: 200,
        product,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async UPDATE_PRODUCT(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      if (req.file) {
        updateData.image = "/uploads/" + req.file.filename;
      }

      const findProduct = await productModel.findOne({ where: { id } });
      if (!findProduct) throw new ClientError("Tahrirlash uchun mahsulot topilmadi!", 404);

      if (updateData.categoryId) {
        const findCategory = await categoryModel.findOne({
          where: { id: updateData.categoryId },
        });
        if (!findCategory) throw new ClientError("Bunday kategoriya mavjud emas!", 404);
      }

      await findProduct.update(updateData);

      return res.status(200).json({
        message: "Mahsulot muvaffaqiyatli yangilandi!",
        status: 200,
        product: findProduct,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async DELETE_PRODUCT(req, res) {
    try {
      const { id } = req.params;

      const findProduct = await productModel.findOne({ where: { id } });
      if (!findProduct) throw new ClientError("O'chirish uchun mahsulot topilmadi!", 404);

      await findProduct.destroy();

      return res.status(200).json({
        message: "Mahsulot muvaffaqiyatli o'chirib tashlandi!",
        status: 200,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },
};
