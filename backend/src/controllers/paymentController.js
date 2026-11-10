
const mongoose = require("mongoose");
const crypto = require("crypto");

const razorpay = require("../config/razorpay");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const PaymentAttempt = require("../models/PaymentAttempt");

const { sendEmail } = require("../services/emailService");

const {
  paymentConfirmationTemplate,
} = require("../utils/emailTemplates");
const { activePromotions, calculatePricing } = require("../utils/pricing");

// Validate shipping address
const validateAddress = (address) => {
  const fields = [
    "fullName",
    "phone",
    "addressLine",
    "city",
    "state",
    "postalCode",
    "country",
  ];

  if (!address || typeof address !== "object") return false;

  const validFields = fields.every(
    (field) =>
      typeof address[field] === "string" &&
      address[field].trim().length > 0
  );

  const phone = String(address.phone || "").replace(/[\s()+-]/g, "");

  return validFields && /^\d{7,15}$/.test(phone);
};

// Send email without affecting payment response
const sendPaymentEmail = async (order, email) => {
  try {
    const emailData = paymentConfirmationTemplate({
      orderNumber: order.orderNumber,
      customerName: order.shippingAddress.fullName,
      items: order.items,
      subtotal: order.subtotal,
      discountAmount: order.discountAmount,
      shippingFee: order.shippingFee,
      totalAmount: order.totalAmount,
    });

    await sendEmail({
      to: email,
      subject: emailData.subject,
      html: emailData.html,
    });

    console.log("Razorpay payment confirmation email sent successfully");
  } catch (error) {
    console.error(
      "Razorpay confirmation email failed:",
      error.message
    );
  }
};

// STEP 1: Create Razorpay order
const createPaymentOrder = async (req, res, next) => {
  try {
    const address = req.body.shippingAddress;

    if (!validateAddress(address)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid shipping address.",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    const items = [];
    let subtotal = 0;
    let itemCount = 0;

    for (const cartItem of cart.items) {
      const product = cartItem.product;

      if (!product || !product.isActive) {
        return res.status(409).json({
          success: false,
          message: "A product in your cart is unavailable.",
        });
      }

      const variant = product.variants.id(cartItem.variantId);

      if (!variant || variant.stock < cartItem.quantity) {
        return res.status(409).json({
          success: false,
          message: `Insufficient stock for ${product.name}.`,
        });
      }

      const price = product.discountPrice ?? product.price;

      subtotal += price * cartItem.quantity;
      itemCount += cartItem.quantity;

      items.push({
        product: product._id,
        productName: product.name,
        image: product.images?.[0]?.url || "",
        variantId: variant._id,
        size: variant.size,
        color: variant.color,
        price,
        quantity: cartItem.quantity,
      });
    }

    const pricing = calculatePricing(subtotal, itemCount, await activePromotions());
    const shippingFee = pricing.shippingFee;
    const totalAmount = pricing.totalAmount;

    // Razorpay amount is in paise
    const amountInPaise = Math.round(totalAmount * 100);

    const receipt = `SS${Date.now()}`;

    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt,
      notes: {
        userId: String(req.user._id),
      },
    });

    // Save trusted server-side payment snapshot
    const attempt = await PaymentAttempt.create({
      user: req.user._id,
      razorpayOrderId: razorpayOrder.id,
      items,
      shippingAddress: {
        fullName: address.fullName.trim(),
        phone: address.phone.trim(),
        addressLine: address.addressLine.trim(),
        city: address.city.trim(),
        state: address.state.trim(),
        postalCode: address.postalCode.trim(),
        country: address.country.trim(),
      },
      subtotal,
      shippingFee,
      discountAmount: pricing.discountAmount,
      promotionTitle: pricing.discountLabel,
      totalAmount,
      status: "CREATED",
    });

    res.status(201).json({
      success: true,
      message: "Payment order created.",
      keyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      attemptId: attempt._id,
    });

  } catch (error) {
    next(error);
  }
};

// STEP 2: Verify Razorpay payment
const verifyPayment = async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are incomplete.",
      });
    }

    const attempt = await PaymentAttempt.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id,
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Payment attempt not found.",
      });
    }

    // Idempotency: prevent duplicate orders and emails
    if (attempt.status === "PAID" && attempt.order) {
      return res.status(200).json({
        success: true,
        message: "Payment was already verified.",
        orderId: attempt.order,
      });
    }

    if (attempt.status !== "CREATED") {
      return res.status(400).json({
        success: false,
        message: "This payment attempt is no longer active.",
      });
    }

    // Verify Razorpay HMAC SHA256 signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    const received = Buffer.from(razorpay_signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature.",
      });
    }

    // Verify payment directly with Razorpay
    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== razorpay_order_id ||
      payment.currency !== "INR" ||
      payment.amount !== Math.round(attempt.totalAmount * 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match our order.",
      });
    }

    if (payment.status !== "captured") {
      return res.status(409).json({
        success: false,
        message:
          "Payment is not captured yet. Please contact support if money was deducted.",
      });
    }

    const session = await mongoose.startSession();

    let createdOrder = null;
    let shouldSendEmail = false;

    try {
      await session.withTransaction(async () => {
        const currentAttempt = await PaymentAttempt.findOne({
          _id: attempt._id,
          user: req.user._id,
        }).session(session);

        if (!currentAttempt) {
          const error = new Error("Payment attempt not found.");
          error.statusCode = 404;
          throw error;
        }

        // Handle concurrent verification safely
        if (
          currentAttempt.status === "PAID" &&
          currentAttempt.order
        ) {
          createdOrder = currentAttempt.order;
          return;
        }

        if (currentAttempt.status !== "CREATED") {
          const error = new Error(
            "Payment attempt is no longer active."
          );
          error.statusCode = 409;
          throw error;
        }

        // Deduct stock after payment verification
        for (const item of currentAttempt.items) {
          const stockUpdate = await Product.updateOne(
            {
              _id: item.product,
              isActive: true,
              variants: {
                $elemMatch: {
                  _id: item.variantId,
                  stock: { $gte: item.quantity },
                },
              },
            },
            {
              $inc: {
                "variants.$.stock": -item.quantity,
              },
            },
            { session }
          );

          if (stockUpdate.modifiedCount !== 1) {
            const error = new Error(
              `Stock is no longer available for ${item.productName}. Your payment was captured. Please contact support for a refund.`
            );
            error.statusCode = 409;
            throw error;
          }
        }

        // Create actual order
        const [order] = await Order.create(
          [
            {
              orderNumber: `SS-${Date.now()}-${crypto
                .randomBytes(3)
                .toString("hex")
                .toUpperCase()}`,
              user: req.user._id,
              items: currentAttempt.items,
              shippingAddress: currentAttempt.shippingAddress,
              subtotal: currentAttempt.subtotal,
              discountAmount: currentAttempt.discountAmount,
              promotionTitle: currentAttempt.promotionTitle,
              shippingFee: currentAttempt.shippingFee,
              totalAmount: currentAttempt.totalAmount,
              paymentMethod: "RAZORPAY",
              paymentStatus: "PAID",
              orderStatus: "CONFIRMED",
            },
          ],
          { session }
        );

        // Update payment attempt
        const attemptUpdate = await PaymentAttempt.updateOne(
          {
            _id: currentAttempt._id,
            status: "CREATED",
          },
          {
            $set: {
              status: "PAID",
              razorpayPaymentId: razorpay_payment_id,
              order: order._id,
            },
          },
          { session }
        );

        if (attemptUpdate.modifiedCount !== 1) {
          const error = new Error(
            "Payment attempt could not be updated."
          );
          error.statusCode = 409;
          throw error;
        }

        // Clear customer cart
        await Cart.updateOne(
          { user: req.user._id },
          { $set: { items: [] } },
          { session }
        );

        createdOrder = order;
        shouldSendEmail = true;
      });

    } finally {
      await session.endSession();
    }

    // Send email only after successful transaction commit
    if (shouldSendEmail && createdOrder) {
      sendPaymentEmail(createdOrder, req.user.email);
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified and order confirmed!",
      orderId: createdOrder._id || createdOrder,
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPaymentOrder,
  verifyPayment,
};
