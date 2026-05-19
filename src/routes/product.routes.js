const { Router } = require("express");
const { CREATE_PRODUCT, GET_ALL_PRODUCTS, GET_ONE_PRODUCT, UPDATE_PRODUCT, DELETE_PRODUCT } = require("../controller/product.controller");
const { authToken, checkAdmin } = require("../guard/auth.guard"); 
const upload = require("../lib/upload.service");

const productRouter = Router();

productRouter.get("/all", GET_ALL_PRODUCTS);
productRouter.get("/:id", GET_ONE_PRODUCT);
productRouter.post("/create", authToken, checkAdmin, upload.single("image"), CREATE_PRODUCT);
productRouter.put("/update/:id", authToken, checkAdmin, UPDATE_PRODUCT);
productRouter.delete("/delete/:id", authToken, checkAdmin, DELETE_PRODUCT);

module.exports = productRouter;