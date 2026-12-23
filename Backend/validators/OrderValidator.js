const validateOrder = (req) => {
  const {
    addressId,
    paymentMethod,
  } = req.body;

  const errors = [];

  if (!addressId) {
    errors.push("Shipping address is required");
  }

  if (
    !paymentMethod ||
    !["COD", "Razorpay"].includes(paymentMethod)
  ) {
    errors.push("Invalid payment method");
  }

  return errors;
};

export default validateOrder;