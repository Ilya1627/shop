const DISCOUNT = 10;
const PERCENT_BASE = 100;
const CENTS_PER_UNIT = 100;

/**
 * Применяет скидку к сумме.
 */
function applyDiscount(total, percent) {
  if (percent <= 0) {
    return total;
  }
  const discount = (total * percent) / PERCENT_BASE;
  return total - discount;
}

/**
 * Считает итоговую сумму корзины с учётом скидки.
 */
function calculateTotal(items) {
  if (!Array.isArray(items)) {
    throw new TypeError('items должен быть массивом');
  }
  if (items.length === 0) {
    return 0;
  }

  let total = 0;
  for (const item of items) {
    const quantity = Number(item.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      continue;
    }
    const price = Number(item.price);
    if (!Number.isFinite(price)) {
      throw new TypeError('Некорректная цена: ' + item.price);
    }
    total += price * quantity;
  }

  if (total > 0) {
    total = applyDiscount(total, DISCOUNT);
  }
  return Math.round(total * CENTS_PER_UNIT) / CENTS_PER_UNIT;
}

module.exports = { calculateTotal, applyDiscount };
