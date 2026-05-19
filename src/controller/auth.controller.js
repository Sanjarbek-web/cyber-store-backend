const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken"); 
const { userModel } = require("../models"); 
const otpGenerator = require("../utils/otp.generator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");
const sendOtp = require("../lib/mail.service");
const { createAccessToken, createRefreshToken } = require("../lib/jwt.service");
const { loginValidator, registerValidator } = require("../utils/user.validator");
const logger = require("../lib/winston.service");

module.exports = {
  async REGISTER(req, res) {
    try {
        let newUser = req.body;

        let { error, value } = registerValidator.validate(newUser);
        if (error) throw new ClientError(error.details[0].message, 400);

        let findUser = await userModel.findOne({ where: { email: value.email } });
        if (findUser) throw new ClientError("User already exists", 400);

        let hashPassword = await bcrypt.hash(value.password, 10);

        let { otp, otpTime } = otpGenerator();
        
        let role = "user";
        if (value.email === "sanjarbekturdiyev0105@gmail.com") {
            role = "admin";
        }

        let user = {
            firstname: value.firstname,
            lastname: value.lastname,
            email: value.email,
            password: hashPassword,
            otp: otp,
            otpTime: otpTime,
            role: role 
        };

        await sendOtp(value.email, otp);
        await userModel.create(user); 
        logger.info("Yangi foydalanuvchi ro'yxatdan o'tdi: " + value.email);
        return res.status(201).json({ message: "User successfully registered!", status: 201 });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async VERIFY(req, res) {
    try {
        let { email, otp } = req.body;
        otp = String(otp).trim(); 
        
        let findUser = await userModel.findOne({ where: { email: email } });
        if (!findUser) throw new ClientError("User not found", 404);
        
        let currentTime = new Date();

        console.log("----------------------------------------");
        console.log("1. Frontenddan kelgan OTP:", otp);
        console.log("2. Bazadagi OTP:", findUser.otp);
        console.log("3. Hozirgi server vaqti:", currentTime);
        console.log("4. Kodning o'lish vaqti (otpTime):", findUser.otpTime);
        console.log("5. Vaqt o'tib ketganmi?:", currentTime > findUser.otpTime);
        console.log("----------------------------------------");
        // ------------------------------------------------------------

        if (currentTime > findUser.otpTime) throw new ClientError("Kodning muddati o'tgan (Otp expired)", 400);
        
        if (findUser.otp !== otp) throw new ClientError("Kod noto'g'ri (Invalid otp)!", 400);

        findUser.isActive = true;
        findUser.otp = null;
        findUser.otpTime = null;
        await findUser.save();

        return res.status(200).json({ message: "User successfully verified!", status: 200 });
    } catch (error) {
        console.log("VERIFY XATOSI:", error); 
        return globalError(error, res);
    }
  },

  async LOGIN(req, res) {
    try {
        let { email, password } = req.body;
        await loginValidator.validate(req.body);
        let findUser = await userModel.findOne({ where: { email: email } });
        if (!findUser) throw new ClientError("User not found!", 404);

        let isMatch = await bcrypt.compare(password, findUser.password);
        if (!isMatch) throw new ClientError("Email or password incorrect!", 400);

        if (!findUser.isActive) throw new ClientError("Iltimos, avval pochtangizni tasdiqlang!", 403);

        const payload = { id: findUser.id, role: findUser.role };
        let accessToken = await createAccessToken(payload);
        let refreshToken = await createRefreshToken(payload);

        findUser.refreshToken = refreshToken;
        await findUser.save();

        res.cookie("refresh_token", refreshToken, {
            httpOnly: true, 
            secure: process.env.NODE_ENV === "production", 
            sameSite: "strict", 
            maxAge: 7 * 24 * 60 * 60 * 1000 
        });
        logger.info("Foydalanuvchi tizimga kirdi: " + email)
        return res.status(200).json({
            message: "User successfully login!", 
            status: 200, 
            accessToken
        });
    } catch (error) {
        return globalError(error, res);
    }
  },

 
  async REFRESH(req, res) {
    try {
        const refreshToken = req.cookies?.refresh_token;
        if (!refreshToken) throw new ClientError("Ruxsat yo'q! Refresh token topilmadi", 403);

        let decoded;
        try {
            decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
        } catch (err) {
            throw new ClientError("Refresh token yaroqsiz yoki muddati o'tgan", 403);
        }

        let user = await userModel.findOne({ where: { id: decoded.id, refreshToken: refreshToken }});

        if (!user) throw new ClientError("Foydalanuvchi topilmadi yoki token eskirgan", 403);

        const payload = { id: user.id, role: user.role };
        const newAccessToken = await createAccessToken(payload);
        const newRefreshToken = await createRefreshToken(payload);

        user.refreshToken = newRefreshToken;
        await user.save();

        res.cookie("refresh_token", newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "Token muvaffaqiyatli yangilandi",
            status: 200,
            accessToken: newAccessToken
        });
    } catch (error) {
        return globalError(error, res);
    }
  },

  async LOGOUT(req, res) {
    try {
        const refreshToken = req.cookies?.refresh_token;
        
        if (refreshToken) {
            await userModel.update({ refreshToken: null }, { where: { refreshToken: refreshToken } });
            res.clearCookie("refresh_token", { 
                httpOnly: true, 
                sameSite: "strict" 
            });
        }

        return res.status(200).json({
            message: "Tizimdan muvaffaqiyatli chiqdingiz!",
            status: 200
        });
    } catch (error) {
        return globalError(error, res);
    }
  },

  async FORGOT_PASSWORD(req, res) {
    try {
        let { email } = req.body;
        
        let user = await userModel.findOne({ where: { email } });
        if (!user) throw new ClientError("Bunday elektron pochta tizimda topilmadi!", 404);

        let { otp, otpTime } = otpGenerator();
        
        user.otp = otp;
        user.otpTime = otpTime;
        await user.save();

        await sendOtp(email, otp); 

        return res.status(200).json({ 
            message: "Pochtangizga parolni tiklash kodi yuborildi!", 
            status: 200 
        });
    } catch (error) {
        return globalError(error, res);
    }
  },

  async RESET_PASSWORD(req, res) {
    try {
        let { email, otp, newPassword } = req.body;

        let user = await userModel.findOne({ where: { email } });
        if (!user) throw new ClientError("User not found", 404);

        let currentTime = new Date();
        if (currentTime > user.otpTime) throw new ClientError("Kodning muddati o'tgan", 400);
        if (user.otp !== String(otp)) throw new ClientError("Kod noto'g'ri!", 400);

        let hashPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashPassword;
        
        user.otp = null;
        user.otpTime = null;
        await user.save();

        return res.status(200).json({ 
            message: "Parolingiz muvaffaqiyatli yangilandi! Endi tizimga kirishingiz mumkin.", 
            status: 200 
        });
    } catch (error) {
        return globalError(error, res);
    }
  }
};