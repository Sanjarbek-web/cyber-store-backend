const { addressModel } = require("../models");
const { addressValidator } = require("../utils/checkout.validator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

module.exports = {
  async ADD_ADDRESS(req, res) {
    try {
      let data = req.body;
      await addressValidator.validateAsync(data);
      
      data.userId = req.user.id; 
      
      let newAddress = await addressModel.create(data);
      return res.status(201).json({ message: "Manzil qo'shildi!", status: 201, address: newAddress });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_MY_ADDRESSES(req, res) {
    try {
      let myAddresses = await addressModel.findAll({ where: { userId: req.user.id } });
      return res.status(200).json({ status: 200, addresses: myAddresses });
    } catch (error) {
      return globalError(error, res);
    }
  },


  async DELETE_ADDRESS(req, res) {
    try {
      let { id } = req.params;
      let address = await addressModel.findOne({ where: { id, userId: req.user.id } });
      
      if (!address) throw new ClientError("Manzil topilmadi!", 404);
      
      await address.destroy();
      return res.status(200).json({ message: "Manzil o'chirildi!", status: 200 });
    } catch (error) {
      return globalError(error, res);
    }
  }
};