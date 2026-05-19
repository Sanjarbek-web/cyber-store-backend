const logger = require("../lib/winston.service");
const { orderModel, orderItemModel, cartItemModel, productModel, shippingMethodModel, addressModel } = require("../models");
const { orderValidator } = require("../utils/order.validator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

module.exports = {
  async CREATE_ORDER(req, res) {
    try {
      let { addressId, shippingMethodId } = await orderValidator.validateAsync(req.body);
      let userId = req.user.id;

      let cartItems = await cartItemModel.findAll({ where: { userId } });
      if (cartItems.length === 0) throw new ClientError("Savatchangiz bo'sh! Avval mahsulot qo'shing", 400);

      let address = await addressModel.findOne({ where: { id: addressId, userId } });
      if (!address) throw new ClientError("Manzil topilmadi!", 404);

      let shipping = await shippingMethodModel.findOne({ where: { id: shippingMethodId } });
      if (!shipping) throw new ClientError("Yetkazib berish usuli topilmadi!", 404);

      let subtotal = 0;
      let orderItemsData = [];

      for (let item of cartItems) {
        let product = await productModel.findOne({ where: { id: item.productId } });
        if (!product) throw new ClientError(`Mahsulot (ID: ${item.productId}) topilmadi!`, 404);

        let itemPrice = Number(product.price);
        subtotal += itemPrice * item.quantity;
        orderItemsData.push({
          productId: product.id,
          quantity: item.quantity,
          price: itemPrice
        });
      }

      let shippingPrice = Number(shipping.price);
      let totalPrice = subtotal + shippingPrice;

      let newOrder = await orderModel.create({
        userId,
        addressId,
        shippingMethodId,
        subtotal,
        shippingPrice,
        totalPrice,
        status: "pending"
      });

      for (let orderItem of orderItemsData) {
        orderItem.orderId = newOrder.id;
        await orderItemModel.create(orderItem);
      }

      await cartItemModel.destroy({ where: { userId } });
      logger.info(`Yangi xarid! OrderID: ${newOrder.id} | Summa: ${totalPrice} so'm | User: ${userId}`);
      return res.status(201).json({
        message: "Muvaffaqiyatli! Buyurtma qabul qilindi.",
        status: 201,
        orderId: newOrder.id,
        totalPrice: totalPrice
      });

    } catch (error) {
      logger.error(`Order yaratishda xato bo'ldi: ${error.message}`);
      return globalError(error, res);
    }
  },

  async GET_MY_ORDERS(req, res) {
    try {
      let userId = req.user.id;

      let myOrders = await orderModel.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']]
      });

      return res.status(200).json({
        message: "Sizning buyurtmalaringiz tarixi",
        status: 200,
        orders: myOrders
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_ORDER_DETAILS(req, res) {
    try {
      let { id } = req.params;
      let userId = req.user.id;

      let order = await orderModel.findOne({ where: { id, userId } });
      if (!order) throw new ClientError("Buyurtma topilmadi!", 404);

      let orderItems = await orderItemModel.findAll({ where: { orderId: id } });

      return res.status(200).json({
        message: "Buyurtma tafsilotlari",
        status: 200,
        order: order,
        items: orderItems
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_ALL_ORDERS(req, res) {
    try {
      let allOrders = await orderModel.findAll({
        order: [['createdAt', 'DESC']]
      });

      return res.status(200).json({
        message: "Barcha buyurtmalar ro'yxati",
        status: 200,
        orders: allOrders
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async UPDATE_ORDER_STATUS(req, res) {
    try {
      let { id } = req.params;
      let { status } = req.body;

      let order = await orderModel.findOne({ where: { id } });
      if (!order) throw new ClientError("Buyurtma topilmadi!", 404);

      order.status = status;
      await order.save();

      return res.status(200).json({
        message: "Buyurtma holati muvaffaqiyatli yangilandi",
        status: 200
      });
    } catch (error) {
      return globalError(error, res);
    }
  }
};