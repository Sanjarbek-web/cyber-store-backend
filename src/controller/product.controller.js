const logger = require("../lib/winston.service");
const { productModel, categoryModel } = require("../models"); 
const { productValidator } = require("../utils/product.validator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

module.exports = {
  async CREATE_PRODUCT(req, res) {
    try {
      let product = req.body;
      if (req.file) {
        product.image = "/uploads/" + req.file.filename;
      }
      
      await productValidator.validateAsync(product);

      let findCategory = await categoryModel.findOne({ where: { id: product.categoryId } });
      if (!findCategory) throw new ClientError("Bunday kategoriya mavjud emas!", 404);

      let newProduct = await productModel.create(product);
      logger.info(`Admin yangi mahsulot qo'shdi: ${newProduct.name} | Narxi: ${newProduct.price}`);
      return res.status(201).json({
        message: "Mahsulot muvaffaqiyatli yaratildi!",
        status: 201,
        product: newProduct
      });
    } catch (error) {
      logger.error(`Mahsulot yaratishda xato: ${error.message}`);
      return globalError(error, res);
    }
  },

  
  async GET_ALL_PRODUCTS(req, res) {
    try {
      let products = await productModel.findAll();

      return res.status(200).json({
        message: "Mahsulotlar ro'yxati",
        status: 200,
        products: products
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  
  async GET_ONE_PRODUCT(req, res) {
    try {
      let { id } = req.params;
      let product = await productModel.findOne({ where: { id: id } });
      
      if (!product) throw new ClientError("Mahsulot topilmadi!", 404);

      return res.status(200).json({
        message: "Mahsulot topildi",
        status: 200,
        product: product
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async UPDATE_PRODUCT(req, res) {
    try {
      let { id } = req.params;
      let updateData = req.body;

      let findProduct = await productModel.findOne({ where: { id: id } });
      if (!findProduct) throw new ClientError("Tahrirlash uchun mahsulot topilmadi!", 404);

      
      if (updateData.categoryId) {
        let findCategory = await categoryModel.findOne({ where: { id: updateData.categoryId } });
        if (!findCategory) throw new ClientError("Bunday kategoriya mavjud emas!", 404);
      }

      await findProduct.update(updateData);

      return res.status(200).json({
        message: "Mahsulot muvaffaqiyatli yangilandi!",
        status: 200,
        product: findProduct
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  
  async DELETE_PRODUCT(req, res) {
    try {
      let { id } = req.params;

      let findProduct = await productModel.findOne({ where: { id: id } });
      if (!findProduct) throw new ClientError("O'chirish uchun mahsulot topilmadi!", 404);

      await findProduct.destroy();

      return res.status(200).json({
        message: "Mahsulot muvaffaqiyatli o'chirib tashlandi!",
        status: 200
      });
    } catch (error) {
      return globalError(error, res);
    }
  }
};