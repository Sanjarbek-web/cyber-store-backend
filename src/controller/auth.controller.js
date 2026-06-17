const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { userModel } = require("../models");
const otpGenerator = require("../utils/otp.generator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");
const sendOtp = require("../lib/mail.service");
const { createAccessToken, createRefreshToken } = require("../lib/jwt.service");
const { loginValidator, registerValidator } = require("../utils/user.validator");
const logger = require("../lib/winston.service");

// Cookie sozlamalari bir joyda — login va refresh bir xil ishlatadi
const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 kun
};

module.exports = {
  async REGISTER(req, res) {
    try {
      const newUser = req.body;

      const { error, value } = registerValidator.validate(newUser);
      if (error) throw new ClientError(error.details[0].message, 400);

      const findUser = await userModel.findOne({ where: { email: value.email } });
      if (findUser) throw new ClientError("User already exists", 400);

      const hashPassword = await bcrypt.hash(value.password, 10);
      const { otp, otpTime } = otpGenerator();

      // Admin emailni kodga yozib qo'yish o'rniga .env dan o'qiymiz
      const role = value.email === process.env.ADMIN_EMAIL ? "admin" : "user";

      const user = {
        firstname: value.firstname,
        lastname: value.lastname,
        email: value.email,
        password: hashPassword,
        otp,
        otpTime,
        role,
      };

      await sendOtp(value.email, otp);
      await userModel.create(user);

      logger.info("Yangi foydalanuvchi ro'yxatdan o'tdi: " + value.email);
      return res
        .status(201)
        .json({ message: "User successfully registered!", status: 201 });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async VERIFY(req, res) {
    try {
      const { email } = req.body;
      const otp = String(req.body.otp).trim();

      const findUser = await userModel.findOne({ where: { email } });
      if (!findUser) throw new ClientError("User not found", 404);

      const currentTime = new Date();
      if (currentTime > findUser.otpTime) {
        throw new ClientError("Kodning muddati o'tgan (Otp expired)", 400);
      }
      if (findUser.otp !== otp) {
        throw new ClientError("Kod noto'g'ri (Invalid otp)!", 400);
      }

      findUser.isActive = true;
      findUser.otp = null;
      findUser.otpTime = null;
      await findUser.save();

      return res
        .status(200)
        .json({ message: "User successfully verified!", status: 200 });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async LOGIN(req, res) {
    try {
      // validateAsync xatolikda exception tashlaydi — natija try/catch'da ushlanadi
      const { email, password } = await loginValidator.validateAsync(req.body);

      const findUser = await userModel.findOne({ where: { email } });
      if (!findUser) throw new ClientError("User not found!", 404);

      const isMatch = await bcrypt.compare(password, findUser.password);
      if (!isMatch) throw new ClientError("Email or password incorrect!", 400);

      if (!findUser.isActive) {
        throw new ClientError("Iltimos, avval pochtangizni tasdiqlang!", 403);
      }

      const payload = { id: findUser.id, role: findUser.role };
      const accessToken = await createAccessToken(payload);
      const refreshToken = await createRefreshToken(payload);

      findUser.refreshToken = refreshToken;
      await findUser.save();

      res.cookie("refresh_token", refreshToken, refreshCookieOptions);

      logger.info("Foydalanuvchi tizimga kirdi: " + email);
      return res.status(200).json({
        message: "User successfully login!",
        status: 200,
        accessToken,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async REFRESH(req, res) {
    try {
      const refreshToken = req.cookies?.refresh_token;
      if (!refreshToken) {
        throw new ClientError("Ruxsat yo'q! Refresh token topilmadi", 403);
      }

      let decoded;
      try {
        decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
      } catch (err) {
        throw new ClientError("Refresh token yaroqsiz yoki muddati o'tgan", 403);
      }

      const user = await userModel.findOne({
        where: { id: decoded.id, refreshToken },
      });
      if (!user) throw new ClientError("Foydalanuvchi topilmadi yoki token eskirgan", 403);

      const payload = { id: user.id, role: user.role };
      const newAccessToken = await createAccessToken(payload);
      const newRefreshToken = await createRefreshToken(payload);

      user.refreshToken = newRefreshToken;
      await user.save();

      res.cookie("refresh_token", newRefreshToken, refreshCookieOptions);

      return res.status(200).json({
        message: "Token muvaffaqiyatli yangilandi",
        status: 200,
        accessToken: newAccessToken,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async LOGOUT(req, res) {
    try {
      const refreshToken = req.cookies?.refresh_token;

      if (refreshToken) {
        await userModel.update(
          { refreshToken: null },
          { where: { refreshToken } }
        );
        res.clearCookie("refresh_token", {
          httpOnly: true,
          sameSite: "strict",
        });
      }

      return res.status(200).json({
        message: "Tizimdan muvaffaqiyatli chiqdingiz!",
        status: 200,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async FORGOT_PASSWORD(req, res) {
    try {
      const { email } = req.body;

      const user = await userModel.findOne({ where: { email } });
      if (!user) throw new ClientError("Bunday elektron pochta tizimda topilmadi!", 404);

      const { otp, otpTime } = otpGenerator();
      user.otp = otp;
      user.otpTime = otpTime;
      await user.save();

      await sendOtp(email, otp);

      return res.status(200).json({
        message: "Pochtangizga parolni tiklash kodi yuborildi!",
        status: 200,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async RESET_PASSWORD(req, res) {
    try {
      const { email, otp, newPassword } = req.body;

      const user = await userModel.findOne({ where: { email } });
      if (!user) throw new ClientError("User not found", 404);

      const currentTime = new Date();
      if (currentTime > user.otpTime) throw new ClientError("Kodning muddati o'tgan", 400);
      if (user.otp !== String(otp)) throw new ClientError("Kod noto'g'ri!", 400);

      user.password = await bcrypt.hash(newPassword, 10);
      user.otp = null;
      user.otpTime = null;
      await user.save();

      return res.status(200).json({
        message: "Parolingiz muvaffaqiyatli yangilandi! Endi tizimga kirishingiz mumkin.",
        status: 200,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },
};
