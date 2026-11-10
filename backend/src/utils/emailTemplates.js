
const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const emailLayout = (title, content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;background:#f4f4f5;font-family:Arial,sans-serif;">
  <div style="max-width:600px;margin:30px auto;background:#ffffff;border-radius:12px;overflow:hidden;">
    <div style="background:#171717;padding:25px;text-align:center;">
      <h1 style="color:#ffffff;margin:0;">SoleSphere</h1>
      <p style="color:#d4d4d8;margin:8px 0 0;">Step into something better.</p>
    </div>

    <div style="padding:30px;color:#27272a;">
      <h2>${title}</h2>
      ${content}
    </div>

    <div style="padding:20px;text-align:center;background:#fafafa;color:#71717a;font-size:12px;">
      © ${new Date().getFullYear()} SoleSphere. All rights reserved.
    </div>
  </div>
</body>
</html>
`;

const welcomeTemplate = (user) => ({
  subject: "Welcome to SoleSphere!",
  html: emailLayout(
    "Welcome aboard!",
    `
      <p>Hi ${escapeHtml(user.name || "there")},</p>
      <p>Thank you for joining SoleSphere.</p>
      <p>Explore our footwear collection and find your perfect pair.</p>
      <p><strong>Happy shopping!</strong></p>
    `
  ),
});

const orderConfirmationTemplate = (order) => ({
  subject: `Order confirmed - ${escapeHtml(order.orderNumber || order._id)}`,
  html: emailLayout("Your order is confirmed!", `<p>Hi ${escapeHtml(order.customerName || "Customer")},</p><p>Your order has been placed successfully.</p><p><strong>Order ID:</strong> ${escapeHtml(order.orderNumber || order._id)}</p>${order.items?.length?`<ul>${order.items.map(item=>`<li>${escapeHtml(item.quantity)} × ${escapeHtml(item.productName)} — ₹${escapeHtml(item.price)}</li>`).join("")}</ul>`:""}<p><strong>Subtotal:</strong> ₹${escapeHtml(order.subtotal ?? order.totalAmount ?? "0")}</p>${order.discountAmount?`<p><strong>Offer savings:</strong> −₹${escapeHtml(order.discountAmount)}</p>`:""}<p><strong>Delivery:</strong> ${order.shippingFee?`₹${escapeHtml(order.shippingFee)}`:"Free"}</p><p><strong>Total:</strong> ₹${escapeHtml(order.totalAmount ?? "0")}</p><p><strong>Payment method:</strong> ${escapeHtml(order.paymentMethod || "COD")}</p><p>We’ll keep you updated as your order moves.</p>`),
});
const paymentConfirmationTemplate = (order) => ({
  subject: `Payment successful - ${escapeHtml(order.orderNumber || order._id)}`,
  html: emailLayout("Payment successful!", `<p>Hi ${escapeHtml(order.customerName || "Customer")},</p><p>Your payment has been verified successfully.</p><p><strong>Order ID:</strong> ${escapeHtml(order.orderNumber || order._id)}</p><p><strong>Subtotal:</strong> ₹${escapeHtml(order.subtotal ?? order.totalAmount ?? "0")}</p>${order.discountAmount?`<p><strong>Offer savings:</strong> −₹${escapeHtml(order.discountAmount)}</p>`:""}<p><strong>Delivery:</strong> ${order.shippingFee?`₹${escapeHtml(order.shippingFee)}`:"Free"}</p><p><strong>Amount paid:</strong> ₹${escapeHtml(order.totalAmount ?? "0")}</p><p>Thank you for choosing SoleSphere!</p>`),
});
const cancellationTemplate = (order) => ({
  subject: `Order cancelled - ${escapeHtml(order.orderNumber || order._id)}`,
  html: emailLayout(
    "Your order has been cancelled",
    `
      <p>Hi ${escapeHtml(order.customerName || "Customer")},</p>
      <p>Your order has been cancelled successfully.</p>
      <p><strong>Order ID:</strong> ${escapeHtml(order.orderNumber || order._id)}</p>
      <p>If you have questions, please contact our support team.</p>
    `
  ),
});


const otpTemplate = ({ code, purpose }) => ({
  subject: purpose === "REGISTER" ? "Verify your SoleSphere account" : "Your SoleSphere password reset code",
  html: emailLayout(
    purpose === "REGISTER" ? "Verify your email" : "Reset your password",
    `<p>Use this one-time code to ${purpose === "REGISTER" ? "verify your Gmail address and finish creating your account" : "reset your SoleSphere password"}:</p><p style="font-size:32px;letter-spacing:8px;font-weight:bold;color:#0b0b0b;padding:12px 0;">${escapeHtml(code)}</p><p>This code expires in 10 minutes and can only be used once. If you did not request it, you can ignore this message.</p>`
  ),
});

const returnTemplate = ({ orderNumber, customerName, status, reason = "" }) => ({
  subject: `Return update - ${escapeHtml(orderNumber)}`,
  html: emailLayout("Return request update", `<p>Hi ${escapeHtml(customerName || "Customer")},</p><p>Your return request for order <strong>${escapeHtml(orderNumber)}</strong> is now <strong>${escapeHtml(status)}</strong>.</p>${reason ? `<p>${escapeHtml(reason)}</p>` : ""}<p>Our support team will follow up with next steps. Any refund is handled after the return is reviewed; this message does not confirm a refund.</p>`),
});
module.exports = {
  welcomeTemplate,
  orderConfirmationTemplate,
  paymentConfirmationTemplate,
  cancellationTemplate,
  otpTemplate,
  returnTemplate,
};
