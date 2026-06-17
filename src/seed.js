// ============================================================
//  SEED — bazaga boshlang'ich (default) ma'lumotlarni yozadi.
//  Ishga tushirish: npm run seed
//
//  Hozircha yetkazib berish usullarini qo'shadi, chunki buyurtma
//  berish uchun kamida bitta shipping method bo'lishi kerak.
// ============================================================
require("dotenv").config();
const { dbConnection, sequelize } = require("./lib/db.service");
const { shippingMethodModel } = require("./models");

const defaultShippingMethods = [
  { name: "Standard", description: "Oddiy yetkazib berish", price: 25000, estimatedDays: "3-5 kun" },
  { name: "Express", description: "Tezkor yetkazib berish", price: 50000, estimatedDays: "1-2 kun" },
  { name: "Pickup", description: "O'zingiz olib ketish", price: 0, estimatedDays: "0 kun" },
];

async function seed() {
  try {
    await dbConnection();

    for (const method of defaultShippingMethods) {
      const [, created] = await shippingMethodModel.findOrCreate({
        where: { name: method.name },
        defaults: method,
      });
      console.log(`${created ? "Qo'shildi" : "Allaqachon mavjud"}: ${method.name}`);
    }

    console.log("Seed muvaffaqiyatli yakunlandi.");
  } catch (error) {
    console.error("Seed xatosi:", error.message);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
}

seed();
