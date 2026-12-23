const calculateOrderTotal = (
  items,
  shippingCharge = 0,
  discount = 0
) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Order must contain at least one item");
  }

  const subtotal = items.reduce((total, item) => {
    const price = Number(item.price);
    const quantity = Number(item.quantity);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(quantity) ||
      price < 0 ||
      quantity <= 0
    ) {
      throw new Error("Invalid product price or quantity");
    }

    return total + price * quantity;
  }, 0);

  shippingCharge = Number(shippingCharge);
  discount = Number(discount);

  if (
    !Number.isFinite(shippingCharge) ||
    !Number.isFinite(discount) ||
    shippingCharge < 0 ||
    discount < 0
  ) {
    throw new Error("Invalid shipping charge or discount");
  }

  const totalAmount = Math.max(
    0,
    subtotal + shippingCharge - discount
  );

  return {
    subtotal,
    shippingCharge,
    discount,
    totalAmount,
  };
};

export default calculateOrderTotal;