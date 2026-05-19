const { Router } = require("express");
const { 
  CREATE_CATEGORY, 
  GET_ALL_CATEGORIES, 
  UPDATE_CATEGORY, 
  DELETE_CATEGORY 
} = require("../controller/category.controller");
const { authToken, checkAdmin } = require("../guard/auth.guard");

const categoryRouter = Router();

categoryRouter.post("/add", authToken, checkAdmin, CREATE_CATEGORY);
categoryRouter.get("/all", GET_ALL_CATEGORIES);
categoryRouter.patch("/edit/:id", authToken, checkAdmin, UPDATE_CATEGORY);
categoryRouter.delete("/delete/:id", authToken, checkAdmin, DELETE_CATEGORY);

module.exports = categoryRouter;