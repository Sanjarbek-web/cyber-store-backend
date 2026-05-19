const { DataTypes } = require("sequelize");
const { sequelize } = require("../lib/db.service");

const orderModel = sequelize.define(
  "Order",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    status: {
      type: DataTypes.ENUM("pending", "paid", "cancelled", "delivered"),
      defaultValue: "pending",
    },
    subtotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    shippingPrice: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    totalPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    // YANGI QO'SHILDI: Tizimdagi bog'liqliklar
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    addressId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    shippingMethodId: {
      type: DataTypes.UUID,
      allowNull: false,
    }
  },
  {
    tableName: "orders",
    timestamps: true,
  }
);

module.exports = orderModel;