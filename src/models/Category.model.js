const { DataTypes } = require("sequelize");
const { sequelize } = require("../lib/db.service");

const categoryModel = sequelize.define(
  "Category",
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
    // icon o'rniga description yozdik va tipini TEXT qildik
    description: {
      type: DataTypes.TEXT, 
      allowNull: true,
    },
  },
  {
    tableName: "categories",
    timestamps: true,
  }
);

module.exports = categoryModel;