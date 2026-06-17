const { Sequelize } = require("sequelize");

const sequelize = new Sequelize({
  dialect: "postgres",
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  username: process.env.DB_USER,
  logging: false,
});

async function dbConnection() {
  try {
    await sequelize.authenticate();
    require("../models");

    // Eslatma: sync({ alter: true }) faqat o'rganish/dev uchun qulay.
    // Real loyihalarda jadval o'zgarishlari "migration"lar orqali boshqariladi.
    const isProd = process.env.NODE_ENV === "production";
    await sequelize.sync(isProd ? undefined : { alter: true });

    console.log("DB successfully connected");
  } catch (error) {
    console.log(`DB connection error: ${error.message}`);
    throw new Error(`DB connection error: ${error.message}`);
  }
}

module.exports = { sequelize, dbConnection };
