// Node'ning o'rnatilgan test runneri (qo'shimcha kutubxona kerak emas).
// Ishga tushirish: npm test
const test = require("node:test");
const assert = require("node:assert");

const { calculateOrderTotals, FREE_SHIPPING_THRESHOLD } = require("../src/lib/rate.service");
const otpGenerator = require("../src/utils/otp.generator");

test("subtotal va total to'g'ri hisoblanadi", () => {
  const result = calculateOrderTotals(
    [
      { price: 100, quantity: 2 },
      { price: 50, quantity: 1 },
    ],
    30
  );
  assert.strictEqual(result.subtotal, 250);
  assert.strictEqual(result.shippingPrice, 30);
  assert.strictEqual(result.totalPrice, 280);
});

test("chegaradan oshganda yetkazib berish bepul bo'ladi", () => {
  const result = calculateOrderTotals(
    [{ price: FREE_SHIPPING_THRESHOLD, quantity: 1 }],
    50000
  );
  assert.strictEqual(result.shippingPrice, 0);
  assert.strictEqual(result.totalPrice, FREE_SHIPPING_THRESHOLD);
});

test("noto'g'ri quantity bo'lsa xato beradi", () => {
  assert.throws(() => calculateOrderTotals([{ price: 100, quantity: 0 }], 0));
});

test("bo'sh savat xato beradi", () => {
  assert.throws(() => calculateOrderTotals([], 10));
});

test("otpGenerator 6 xonali kod va kelajakdagi vaqt qaytaradi", () => {
  const { otp, otpTime } = otpGenerator();
  assert.match(otp, /^\d{6}$/);
  assert.ok(otpTime instanceof Date);
  assert.ok(otpTime.getTime() > Date.now());
});
