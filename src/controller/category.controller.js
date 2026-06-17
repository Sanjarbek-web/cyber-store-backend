const { categoryModel } = require("../models");
const { categoryValidator } = require("../utils/category.validator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

module.exports = {
  async CREATE_CATEGORY(req, res) {
    try {
      const category = req.body;
      await categoryValidator.validateAsync(category);

      const findCategory = await categoryModel.findOne({
        where: { name: category.name },
      });
      if (findCategory) throw new ClientError("Bu kategoriya allaqachon mavjud!", 400);

      const newCategory = await categoryModel.create(category);

      return res.status(201).json({
        message: "Kategoriya muvaffaqiyatli yaratildi!",
        status: 201,
        category: newCategory,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_ALL_CATEGORIES(req, res) {
    try {
      const categories = await categoryModel.findAll({
        order: [["createdAt", "DESC"]],
      });

      return res.status(200).json({
        message: "Barcha kategoriyalar",
        status: 200,
        categories,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async UPDATE_CATEGORY(req, res) {
    try {
      const { id } = req.params;
      // Model maydonlari: name, description (avval xato bilan "image" yozilgan edi)
      const { name, description } = req.body;

      const findCategory = await categoryModel.findByPk(id);
      if (!findCategory) throw new ClientError("Kategoriya topilmadi!", 404);

      if (name && name !== findCategory.name) {
        const nameExists = await categoryModel.findOne({ where: { name } });
        if (nameExists) {
          throw new ClientError("Bu nomdagi kategoriya allaqachon mavjud!", 400);
        }
        findCategory.name = name;
      }

      if (description !== undefined) findCategory.description = description;

      await findCategory.save();

      return res.status(200).json({
        message: "Kategoriya muvaffaqiyatli tahrirlandi!",
        status: 200,
        category: findCategory,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async DELETE_CATEGORY(req, res) {
    try {
      const { id } = req.params;

      const findCategory = await categoryModel.findByPk(id);
      if (!findCategory) throw new ClientError("Kategoriya topilmadi!", 404);

      await findCategory.destroy();

      return res.status(200).json({
        message: "Kategoriya muvaffaqiyatli o'chirildi!",
        status: 200,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },
};
