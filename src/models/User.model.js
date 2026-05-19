const { DataTypes } = require("sequelize");
const { sequelize } = require("../lib/db.service");


const userModel = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    firstname: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastname: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true, // Email takrorlanmasligi kerak
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM("user", "admin"),
      defaultValue: "user",
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: false, // OTP tasdiqlanmaguncha foydalanuvchi aktiv bo'lmaydi
    },
    otp: {
      type: DataTypes.STRING,
      allowNull: true, // Boshida bo'sh bo'ladi
    },
    otpTime: {
      type: DataTypes.DATE,
      allowNull: true, // Boshida bo'sh bo'ladi
    },
    refreshToken: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "users",
    timestamps: true,
  }
);

module.exports = userModel;