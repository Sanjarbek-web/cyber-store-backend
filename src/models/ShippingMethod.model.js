const { DataTypes } = require("sequelize");
const { sequelize } = require("../lib/db.service");

const shippingMethodModel = sequelize.define(
  "ShippingMethod",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    price: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },

    estimatedDays: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: "shipping_methods",
    timestamps: true,
  }
);

module.exports = shippingMethodModel;