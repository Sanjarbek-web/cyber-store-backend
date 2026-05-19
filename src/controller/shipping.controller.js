const { shippingMethodModel } = require("../models");
const { shippingValidator } = require("../utils/checkout.validator");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

module.exports = {
  async CREATE_SHIPPING(req, res) {
    try {
      let data = req.body;
      await shippingValidator.validateAsync(data);
      
      let newShipping = await shippingMethodModel.create(data);
      return res.status(201).json({ message: "Yetkazib berish usuli qo'shildi!", status: 201, shipping: newShipping });
    } catch (error) {
      return globalError(error, res);
    }
  },

  async GET_ALL_SHIPPING(req, res) {
    try {
      let shippings = await shippingMethodModel.findAll();
      return res.status(200).json({ status: 200, shippings });
    } catch (error) {
      return globalError(error, res);
    }
  }
};