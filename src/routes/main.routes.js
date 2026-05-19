const { Router } = require("express");
const authRouter = require("./auth.routes");
const categoryRouter = require("./category.routes");
const productRouter = require("./product.routes"); 
const cartRouter = require("./cart.routes");
const adressRouter = require("./address.routes");
const shippingRouter = require("./shipping.routes");
const orderRouter = require("./order.routes");
const usersRouter = require("./users.routes");

const mainRouter = Router();

mainRouter.use("/auth", authRouter); 
mainRouter.use("/category", categoryRouter);
mainRouter.use("/product", productRouter); 
mainRouter.use("/cart",cartRouter);
mainRouter.use("/address",adressRouter)
mainRouter.use("/shipping",shippingRouter);
mainRouter.use("/order", orderRouter);
mainRouter.use("/users",usersRouter);

module.exports = mainRouter;