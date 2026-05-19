const { Router } = require("express");
const { ADD_TO_CART, GET_MY_CART, REMOVE_FROM_CART, UPDATE_CART_QUANTITY } = require("../controller/cart.controller");
const { authToken } = require("../guard/auth.guard"); 

const cartRouter = Router();

cartRouter.post("/add", authToken, ADD_TO_CART);
cartRouter.get("/my-cart", authToken, GET_MY_CART);
cartRouter.put("/update/:id", authToken, UPDATE_CART_QUANTITY);
cartRouter.delete("/remove/:id", authToken, REMOVE_FROM_CART);

module.exports = cartRouter;