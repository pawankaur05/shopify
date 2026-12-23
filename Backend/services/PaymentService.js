import crypto from "crypto";

import razorpay from "../config/Razorpay.js";


// Create Razorpay Order
export const createRazorpayOrder = async (amount) => {
  const options = {
    amount: Math.round(amount * 100),
    currency: "INR",
    receipt: `receipt_${Date.now()}`,
  };

  const order = await razorpay.orders.create(options);

  return order;
};


// Verify Razorpay Signature
export const verifyRazorpaySignature = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  const generatedSignature = crypto
    .createHmac(
      "sha256",
      process.env.RAZORPAY_KEY_SECRET
    )
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const signatureBuffer = Buffer.from(
    generatedSignature,
    "hex"
  );

  const receivedSignatureBuffer = Buffer.from(
    razorpaySignature,
    "hex"
  );

  if (
    signatureBuffer.length !== receivedSignatureBuffer.length
  ) {
    return false;
  }

  return crypto.timingSafeEqual(
    signatureBuffer,
    receivedSignatureBuffer
  );
};


// Fetch Razorpay Payment
export const fetchRazorpayPayment = async (
  paymentId
) => {
  const payment = await razorpay.payments.fetch(paymentId);

  return payment;
};


// Check Payment Status
export const checkPaymentCaptured = async (
  paymentId,
  expectedAmount
) => {
  const payment = await fetchRazorpayPayment(paymentId);

  if (payment.status !== "captured") {
    throw new Error("Payment has not been captured");
  }

  if (payment.currency !== "INR") {
    throw new Error("Invalid payment currency");
  }

  if (payment.amount !== Math.round(expectedAmount * 100)) {
    throw new Error("Payment amount does not match");
  }

  return payment;
};