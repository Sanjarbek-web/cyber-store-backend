const logger = require("../lib/winston.service");
const { sequelize } = require("../lib/db.service");
const {
  orderModel,
  orderItemModel,
  cartItemModel,
  productModel,
  shippingMethodModel,
  addressModel,
} = require("../models");
const { orderValidator } = require("../utils/order.validator");
const { calculateOrderTotals } = require("../lib/rate.service");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

const ALLOWED_STATUSES = ["pending", "paid", "cancelled", "delivered"];

module.exports = {
  async CREATE_ORDER(req, res) {
    // Validatsiyani tranzaksiyadan oldin bajaramiz
    let payload;
    try {
      payload = await orderValidator.validateAsync(req.body);
    } catch (error) {
      return globalError(error, res);
    }

    // MUHIM: butun jarayonni bitta tranzaksiyaga o'raymiz.
    // Agar oraliqda biror amal xato bersa — hamma o'zgarish bekor qilinadi (rollback).
    // Shunda "buyurtma yaratildi-yu, mahsulotlari yo'q" kabi nuqsonli holat bo'lmaydi.
    const t = await sequelize.transaction();
    try {
      const { addressId, shippingMethodId } = payload;
      const userId = req.user.id;

      const cartItems = await cartItemModel.findAll({
        where: { userId },
        transaction: t,
      });
      if (cartItems.length === 0) {
        throw new ClientError("Savatchangiz bo'sh! Avval mahsulot qo'shing", 400);
      }

      const address = await addressModel.findOne({
        where: { id: addressId, userId },
        transaction: t,
      });
      if (!address) throw new ClientError("Manzil topilmadi!", 404);

      const shipping = await shippingMethodModel.findOne({
        where: { id: shippingMethodId },
        transaction: t,
      });
      if (!shipping) throw new ClientError("Yetkazib berish usuli topilmadi!", 404);

      // N+1 so'rovning oldini olish: barcha mahsulotni bitta so'rovda olamiz
      const productIds = cartItems.map((ci) => ci.productId);
      const products = await productModel.findAll({
        where: { id: productIds },
        transaction: t,
      });
      const productMap = new Map(products.map((p) => [p.id, p]));

      const orderItemsData = [];
      for (const item of cartItems) {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new ClientError(`Mahsulot (ID: ${item.productId}) topilmadi!`, 404);
        }
        // Ombordagi qoldiqni tekshiramiz
        if (product.stock < item.quantity) {
          throw new ClientError(
            `"${product.name}" uchun omborda yetarli mahsulot yo'q. Mavjud: ${product.stock} ta`,
            400
          );
        }
        orderItemsData.push({
          productId: product.id,
          quantity: item.quantity,
          price: Number(product.price),
        });
      }

      // Narxni Rate Engine orqali hisoblaymiz
      const { subtotal, shippingPrice, totalPrice } = calculateOrderTotals(
        orderItemsData,
        shipping.price
      );

      const newOrder = await orderModel.create(
        {
          userId,
          addressId,
          shippingMethodId,
          subtotal,
          shippingPrice,
          totalPrice,
          status: "pending",
        },
        { transaction: t }
      );

      for (const orderItem of orderItemsData) {
        orderItem.orderId = newOrder.id;
        await orderItemModel.create(orderItem, { transaction: t });

        // Sotilgan miqdorni ombordan ayiramiz
        await productModel.decrement("stock", {
          by: orderItem.quantity,
          where: { id: orderItem.productId },
          transaction: t,
        });
      }

      // Savatchani tozalaymiz
      await cartItemModel.destroy({ where: { userId }, transaction: t });

      // Hamma amal muvaffaqiyatli — o'zgarishlarni saqlaymiz
      await t.commit();

      logger.info(
        `Yangi xarid! OrderID: ${newOrder.id} | Summa: ${totalPrice} | User: ${userId}`
      );
      return res.status(201).json({
        message: "Muvaffaqiyatli! Buyurtma qabul qilindi.",
        status: 201,
        orderId: newOrder.id,
        subtotal,
        shippingPrice,
        totalPrice,
      });
    } catch (error) {
      // Xatolikda barcha o'zgarishni bekor qilamiz
      await t.rollback();
      logger.error(`Order yaratishda xato bo'ldi: ${error.message}`);
      return globalError(error, res);
    }
  },

  async GET_MY_ORDERS(req, res) {
    try {
      const userId = req.user.id;

      const myOrders = await orderModel.findAll({
        where: { userId },
        order: [["createdAt", "DESC"]],
      });

      return res.status(200).json({
        message: "Sizning buyurtmalaringiz tarixi",
        status: 200,
        orders: myOrders,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_ORDER_DETAILS(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const order = await orderModel.findOne({ where: { id, userId } });
      if (!order) throw new ClientError("Buyurtma topilmadi!", 404);

      const orderItems = await orderItemModel.findAll({
        where: { orderId: id },
        include: [{ model: productModel }],
      });

      return res.status(200).json({
        message: "Buyurtma tafsilotlari",
        status: 200,
        order,
        items: orderItems,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_ALL_ORDERS(req, res) {
    try {
      const allOrders = await orderModel.findAll({
        order: [["createdAt", "DESC"]],
      });

      return res.status(200).json({
        message: "Barcha buyurtmalar ro'yxati",
        status: 200,
        orders: allOrders,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async UPDATE_ORDER_STATUS(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // Status faqat ruxsat etilgan qiymatlardan biri bo'lishi kerak
      if (!ALLOWED_STATUSES.includes(status)) {
        throw new ClientError(
          `Status noto'g'ri! Ruxsat etilgan qiymatlar: ${ALLOWED_STATUSES.join(", ")}`,
          400
        );
      }

      const order = await orderModel.findOne({ where: { id } });
      if (!order) throw new ClientError("Buyurtma topilmadi!", 404);

      order.status = status;
      await order.save();

      return res.status(200).json({
        message: "Buyurtma holati muvaffaqiyatli yangilandi",
        status: 200,
        order,
      });
    } catch (error) {
      return globalError(error, res);
    }
  },
};
