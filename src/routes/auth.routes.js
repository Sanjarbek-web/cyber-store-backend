const { Router } = require("express");
const { REGISTER, VERIFY, LOGIN, FORGOT_PASSWORD, RESET_PASSWORD, REFRESH, LOGOUT } = require("../controller/auth.controller");

const authRouter = Router();
authRouter.post("/register", REGISTER);
authRouter.post("/verify", VERIFY);
authRouter.post("/login", LOGIN);

authRouter.post("/forgot-password", FORGOT_PASSWORD);
authRouter.post("/reset-password", RESET_PASSWORD);

authRouter.post("/refresh", REFRESH);
authRouter.post("/logout", LOGOUT);
module.exports = authRouter;