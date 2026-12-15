function calculatePrice(price, discountPercentage) {
  return (price - (discountPercentage * price) / 100).toFixed(2);
}

export default calculatePrice;
