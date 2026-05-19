const { DataTypes } = require("sequelize");
const { sequelize } = require("../lib/db.service");

const addressModel = sequelize.define(
  "Address",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    }, 
    region: {
      type: DataTypes.STRING,
      allowNull: false, 
    },
    city: {
      type: DataTypes.STRING,
      allowNull: false, 
    },
    street: {
      type: DataTypes.STRING, 
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    }
  },
  {
    tableName: "addresses",
    timestamps: true,
  }
);

module.exports = addressModel;