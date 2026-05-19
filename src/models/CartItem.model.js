const { DataTypes } = require("sequelize");
const { sequelize } = require("../lib/db.service");

const cartItemModel = sequelize.define(
  "CartItem",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
    }
  },
  {
    tableName: "cart_items",
    timestamps: true,
  }
);

module.exports = cartItemModel;