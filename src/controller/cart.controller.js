const { cartItemModel, productModel } = require("../models");
const { cartValidator } = require("../utils/cart.validator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

module.exports = {
  async ADD_TO_CART(req, res) {
    try {
      const { productId, quantity = 1 } = await cartValidator.validateAsync(req.body);
      const userId = req.user.id;

      const product = await productModel.findOne({ where: { id: productId } });
      if (!product) throw new ClientError("Mahsulot topilmadi!", 404);

      const existingItem = await cartItemModel.findOne({ where: { userId, productId } });
      const desiredQuantity = (existingItem ? existingItem.quantity : 0) + quantity;

      // Savatdagi umumiy miqdor ombordagi qoldiqdan oshmasligi kerak
      if (product.stock < desiredQuantity) {
        throw new ClientError(
          `Omborda yetarli mahsulot yo'q. Mavjud: ${product.stock} ta`,
          400
        );
      }

      if (existingItem) {
        existingItem.quantity = desiredQuantity;
        await existingItem.save();
        return res
          .status(200)
          .json({ message: "Mahsulot soni oshirildi!", status: 200, cartItem: existingItem });
      }

      const newCartItem = await cartItemModel.create({ userId, productId, quantity });
      return res
        .status(201)
        .json({ message: "Mahsulot savatchaga qo'shildi!", status: 201, cartItem: newCartItem });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_MY_CART(req, res) {
    try {
      const userId = req.user.id;

      const myCart = await cartItemModel.findAll({
        where: { userId },
        include: [{ model: productModel }],
        order: [["createdAt", "DESC"]],
      });

      return res
        .status(200)
        .json({ message: "Sizning savatchangiz", status: 200, cart: myCart });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async REMOVE_FROM_CART(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const cartItem = await cartItemModel.findOne({ where: { id, userId } });
      if (!cartItem) throw new ClientError("Savatchada bunday element topilmadi!", 404);

      await cartItem.destroy();
      return res
        .status(200)
        .json({ message: "Mahsulot savatchadan olib tashlandi!", status: 200 });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async UPDATE_CART_QUANTITY(req, res) {
    try {
      const { id } = req.params;
      const { quantity } = req.body;
      const userId = req.user.id;

      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new ClientError("Soni kamida 1 ta (butun son) bo'lishi kerak!", 400);
      }

      const cartItem = await cartItemModel.findOne({ where: { id, userId } });
      if (!cartItem) throw new ClientError("Savatchada bunday element topilmadi!", 404);

      const product = await productModel.findOne({ where: { id: cartItem.productId } });
      if (product && product.stock < quantity) {
        throw new ClientError(
          `Omborda yetarli mahsulot yo'q. Mavjud: ${product.stock} ta`,
          400
        );
      }

      cartItem.quantity = quantity;
      await cartItem.save();

      return res
        .status(200)
        .json({ message: "Soni o'zgartirildi!", status: 200, cartItem });
    } catch (error) {
      return globalError(error, res);
    }
  },
};
