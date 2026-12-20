


const roundPrice = (value) => {
  if (typeof value !== 'number' || isNaN(value)) return 0;
  return Math.round(value * 100) / 100;
};

const calculateDiscountedPrice = (price, offers = []) => {
  if (!price || typeof price !== 'number') {
    return { price: 0, oldPrice: null, discountPercentage: 0 };
  }

  if (!offers.length) {
    return { price: roundPrice(price), oldPrice: null, discountPercentage: 0 };
  }

  const best = Math.max(...offers.map((o) => o.percentage || 0));
  if (best <= 0) {
    return { price: roundPrice(price), oldPrice: null, discountPercentage: 0 };
  }

  const final = Math.max(0, price - (price * best) / 100);

  return {
    price: roundPrice(final),
    oldPrice: roundPrice(price),
    discount: best,
  };
};

module.exports = { calculateDiscountedPrice, roundPrice };