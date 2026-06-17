const { userModel } = require("../models");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

const ALLOWED_ROLES = ["user", "admin"];

module.exports = {
  async GET_ALL_USERS(req, res) {
    try {
      const users = await userModel.findAll({
        attributes: { exclude: ["password", "refreshToken", "otp", "otpTime"] },
        order: [["createdAt", "DESC"]],
      });

      return res.status(200).json({
        message: "Foydalanuvchilar ro'yxati",
        status: 200,
        users,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async UPDATE_ROLE(req, res) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!ALLOWED_ROLES.includes(role)) {
        throw new ClientError("Rol faqat 'user' yoki 'admin' bo'lishi mumkin!", 400);
      }

      const findUser = await userModel.findByPk(id);
      if (!findUser) throw new ClientError("Foydalanuvchi tizimda topilmadi!", 404);

      // Bosh adminni (.env dagi) himoyalaymiz
      if (findUser.email === process.env.ADMIN_EMAIL && role === "user") {
        throw new ClientError("Bosh adminning rolini o'zgartirish mumkin emas!", 403);
      }

      findUser.role = role;
      await findUser.save();

      return res.status(200).json({
        message: `Foydalanuvchi roli muvaffaqiyatli '${role}' qilib belgilandi!`,
        status: 200,
        user: { id: findUser.id, email: findUser.email, role: findUser.role },
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async DELETE_USER(req, res) {
    try {
      const { id } = req.params;

      const findUser = await userModel.findByPk(id);
      if (!findUser) throw new ClientError("Foydalanuvchi topilmadi!", 404);

      if (findUser.email === process.env.ADMIN_EMAIL) {
        throw new ClientError("Bosh adminni tizimdan o'chirish taqiqlanadi!", 403);
      }

      await findUser.destroy();

      return res.status(200).json({
        message: "Foydalanuvchi tizimdan muvaffaqiyatli o'chirildi!",
        status: 200,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },
};
