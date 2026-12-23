import crypto from "crypto";

const generateOrderNumber = () => {
  const timestamp = Date.now();

  const randomNumber = crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase();

  return `ORD-${timestamp}-${randomNumber}`;
};

export default generateOrderNumber;