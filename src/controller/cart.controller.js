const { cartItemModel, productModel } = require("../models");
const { cartValidator } = require("../utils/cart.validator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

module.exports = {
  async ADD_TO_CART(req, res) {
    try {
      let { productId, quantity = 1 } = await cartValidator.validateAsync(req.body);
      
      let userId = req.user.id; 

      let product = await productModel.findOne({ where: { id: productId } });
      if (!product) throw new ClientError("Mahsulot topilmadi!", 404);

      let existingItem = await cartItemModel.findOne({ where: { userId, productId } });

      if (existingItem) {
        existingItem.quantity += quantity;
        await existingItem.save();
        return res.status(200).json({ message: "Mahsulot soni oshirildi!", status: 200, cartItem: existingItem });
      }

      let newCartItem = await cartItemModel.create({ userId, productId, quantity });
      return res.status(201).json({ message: "Mahsulot savatchaga qo'shildi!", status: 201, cartItem: newCartItem });

    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_MY_CART(req, res) {
    try {
      let userId = req.user.id;
      
      // MANA SHU YERGA O'ZGARTIRISH KIRITILDI: include qo'shildi
      let myCart = await cartItemModel.findAll({ 
        where: { userId },
        include: [
          { model: productModel } // Bu qator Product haqidagi barcha ma'lumotlarni qo'shib beradi
        ]
      });

      return res.status(200).json({ message: "Sizning savatchangiz", status: 200, cart: myCart });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async REMOVE_FROM_CART(req, res) {
    try {
      let { id } = req.params; 
      let userId = req.user.id;

      let cartItem = await cartItemModel.findOne({ where: { id, userId } });
      if (!cartItem) throw new ClientError("Savatchada bunday element topilmadi!", 404);

      await cartItem.destroy();
      return res.status(200).json({ message: "Mahsulot savatchadan olib tashlandi!", status: 200 });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async UPDATE_CART_QUANTITY(req, res) {
    try {
      let { id } = req.params;
      let { quantity } = req.body;
      let userId = req.user.id;

      if (!quantity || quantity < 1) throw new ClientError("Soni kamida 1 ta bo'lishi kerak!", 400);

      let cartItem = await cartItemModel.findOne({ where: { id, userId } });
      if (!cartItem) throw new ClientError("Savatchada bunday element topilmadi!", 404);

      cartItem.quantity = quantity;
      await cartItem.save();

      return res.status(200).json({ message: "Soni o'zgartirildi!", status: 200, cartItem });
    } catch (error) {
      return globalError(error, res);
    }
  }
};