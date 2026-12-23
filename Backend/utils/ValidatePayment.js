import crypto from "crypto";

const validatePayment = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  if (
    !razorpayOrderId ||
    !razorpayPaymentId ||
    !razorpaySignature
  ) {
    return false;
  }

  if (!process.env.RAZORPAY_KEY_SECRET) 
    {
    throw new Error(
      "RAZORPAY_KEY_SECRET is missing in environment variables"
    );
  }

  const generatedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const receivedBuffer = Buffer.from(razorpaySignature, "hex");
  const generatedBuffer = Buffer.from(generatedSignature, "hex");

  if (
    receivedBuffer.length !== generatedBuffer.length ||
    receivedBuffer.length === 0
  ) {
    return false;
  }

  return crypto.timingSafeEqual(
    generatedBuffer,
    receivedBuffer
  );                                //returns true or false
};

export default validatePayment;