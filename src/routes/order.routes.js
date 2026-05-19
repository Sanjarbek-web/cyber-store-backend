const express = require("express");
const { CREATE_ORDER, GET_MY_ORDERS, GET_ORDER_DETAILS, GET_ALL_ORDERS, UPDATE_ORDER_STATUS } = require("../controller/order.controller");
const { authToken, checkAdmin } = require("../guard/auth.guard"); 

const orderRouter = express.Router();

orderRouter.post("/create", authToken, CREATE_ORDER);
orderRouter.get("/my-orders", authToken, GET_MY_ORDERS);

orderRouter.get("/all", authToken, checkAdmin, GET_ALL_ORDERS); 
orderRouter.patch("/update/:id", authToken, checkAdmin, UPDATE_ORDER_STATUS); 

orderRouter.get("/:id", authToken, GET_ORDER_DETAILS);

module.exports = orderRouter;