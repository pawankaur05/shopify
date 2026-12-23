import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Send Email
export const sendEmailService = async ({
  to,
  subject,
  html,
}) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email configuration is missing");
  }

  const result = await transporter.sendMail({
    from: `"Shopify Store" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });

  return result;
};

// Send Order Confirmation Email
export const sendOrderConfirmationEmail = async (
  user,
  order
) => {
  return sendEmailService({
    to: user.email,
    subject: "Your Order Has Been Confirmed",

    html: `
      <h2>Thank you for your order, ${user.name}!</h2>

      <p>Your order has been successfully placed.</p>

      <p><strong>Order ID:</strong> ${order._id}</p>

      <p><strong>Total Amount:</strong> ₹${order.totalAmount}</p>

      <p>Thank you for shopping with us.</p>
    `,
  });
};