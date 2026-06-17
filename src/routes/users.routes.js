const { Router } = require("express");
const { GET_ALL_USERS, UPDATE_ROLE, DELETE_USER } = require("../controller/users.controller");
const { authToken, checkAdmin } = require("../guard/auth.guard");

const usersRouter = Router();

// Bu amallar faqat admin uchun — token va admin tekshiruvi majburiy!
usersRouter.get("/all", authToken, checkAdmin, GET_ALL_USERS);
usersRouter.patch("/role/:id", authToken, checkAdmin, UPDATE_ROLE);
usersRouter.delete("/delete/:id", authToken, checkAdmin, DELETE_USER);

module.exports = usersRouter;
