const { Router } = require("express");
const { ADD_ADDRESS, GET_MY_ADDRESSES, DELETE_ADDRESS } = require("../controller/address.controller");
const { authToken } = require("../guard/auth.guard"); 

const adressRouter = Router();

adressRouter.post("/add", authToken, ADD_ADDRESS);
adressRouter.get("/my-addresses", authToken, GET_MY_ADDRESSES);
adressRouter.delete("/delete/:id", authToken, DELETE_ADDRESS);

module.exports = adressRouter;