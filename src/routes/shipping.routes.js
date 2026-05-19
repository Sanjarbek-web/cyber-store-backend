const express = require("express");
const { CREATE_SHIPPING, GET_ALL_SHIPPING } = require("../controller/shipping.controller");
const { authToken, checkAdmin } = require("../guard/auth.guard"); 

const shippingRouter = express.Router();

shippingRouter.post("/create", authToken, checkAdmin, CREATE_SHIPPING);
shippingRouter.get("/all", authToken, GET_ALL_SHIPPING);

module.exports = shippingRouter;