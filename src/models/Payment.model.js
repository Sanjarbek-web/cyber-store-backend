const { DataTypes } = require("sequelize");
const { sequelize } = require("../lib/db.service");

const paymentModel = sequelize.define(
  "Payment",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    method: {
      type: DataTypes.ENUM("card", "paypal", "cash"),
      allowNull: false,
    },

    status: {
      type: DataTypes.ENUM("pending", "success", "failed"),
      defaultValue: "pending",
    },

    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
  },
  {
    tableName: "payments",
    timestamps: true,
  }
);

module.exports = paymentModel;