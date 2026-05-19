const { categoryModel } = require("../models"); 
const { categoryValidator } = require("../utils/category.validator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

module.exports = {
  async CREATE_CATEGORY(req, res) {
    try {
      let category = req.body;
      await categoryValidator.validateAsync(category);

      let findCategory = await categoryModel.findOne({ where: { name: category.name } });
      if (findCategory) throw new ClientError("Bu kategoriya allaqachon mavjud!", 400);

      let newCategory = await categoryModel.create(category);

      return res.status(201).json({
        message: "Kategoriya muvaffaqiyatli yaratildi!",
        status: 201,
        category: newCategory
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_ALL_CATEGORIES(req, res) {
    try {
      let categories = await categoryModel.findAll({
        order: [['createdAt', 'DESC']]
      });

      return res.status(200).json({
        message: "Barcha kategoriyalar",
        status: 200,
        categories
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async UPDATE_CATEGORY(req, res) {
  try {
    let { id } = req.params;
    let { name, description } = req.body;

    let findCategory = await categoryModel.findByPk(id);
    if (!findCategory) throw new ClientError("Kategoriya topilmadi!", 404);

    if (name && name !== findCategory.name) {
      let nameExists = await categoryModel.findOne({ where: { name } });
      if (nameExists) throw new ClientError("Bu nomdagi kategoriya allaqachon mavjud!", 400);
    }

    findCategory.name = name || findCategory.name;
    findCategory.description = description || findCategory.description;

    await findCategory.save();

    return res.status(200).json({
      message: "Kategoriya muvaffaqiyatli tahrirlandi!",
      status: 200,
      category: findCategory
    });
  } catch (error) {
    return globalError(error, res);
  }
},

  async DELETE_CATEGORY(req, res) {
    try {
      let { id } = req.params;

      let findCategory = await categoryModel.findByPk(id);
      if (!findCategory) throw new ClientError("Kategoriya topilmadi!", 404);

      await findCategory.destroy();

      return res.status(200).json({
        message: "Kategoriya muvaffaqiyatli o'chirildi!",
        status: 200
      });
    } catch (error) {
      return globalError(error, res);
    }
  }
};