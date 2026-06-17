// ============================================================
//  RATE ENGINE — buyurtma narxini (tarifni) hisoblovchi modul
// ------------------------------------------------------------
//  Bu "toza funksiya" (pure function): bir xil kirish doim bir
//  xil natija beradi va hech qanday tashqi holatga (DB, vaqt)
//  bog'liq emas. Shuning uchun unga test yozish juda oson.
//
//  Biznes qoidasi: agar mahsulotlar summasi belgilangan
//  chegaradan oshsa, yetkazib berish bepul bo'ladi.
// ============================================================

// 1 000 000 so'mdan oshsa yetkazib berish bepul
const FREE_SHIPPING_THRESHOLD = 1_000_000;

/**
 * @param {Array<{price:number, quantity:number}>} items - savatdagi mahsulotlar
 * @param {number} shippingPrice - tanlangan yetkazib berish narxi
 * @returns {{subtotal:number, shippingPrice:number, totalPrice:number}}
 */
function calculateOrderTotals(items, shippingPrice) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Hisoblash uchun kamida bitta mahsulot bo'lishi kerak");
  }

  let subtotal = 0;
  for (const item of items) {
    const price = Number(item.price);
    const qty = Number(item.quantity);

    if (Number.isNaN(price) || price < 0) {
      throw new Error("Mahsulot narxi noto'g'ri");
    }
    if (!Number.isInteger(qty) || qty < 1) {
      throw new Error("Mahsulot soni kamida 1 ta (butun son) bo'lishi kerak");
    }

    subtotal += price * qty;
  }

  let shipping = Number(shippingPrice) || 0;
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    shipping = 0;
  }

  const totalPrice = subtotal + shipping;

  // Pul qiymatlarini 2 xonagacha yaxlitlaymiz
  return {
    subtotal: Number(subtotal.toFixed(2)),
    shippingPrice: Number(shipping.toFixed(2)),
    totalPrice: Number(totalPrice.toFixed(2)),
  };
}

module.exports = { calculateOrderTotals, FREE_SHIPPING_THRESHOLD };
