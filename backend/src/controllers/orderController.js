
const mongoose = require("mongoose");
const crypto = require("crypto");

const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const { sendEmail } = require("../services/emailService");
const { activePromotions, calculatePricing } = require("../utils/pricing");

const {
  orderConfirmationTemplate,
  cancellationTemplate,
  returnTemplate,
} = require("../utils/emailTemplates");

// Generate unique order number
const generateOrderNumber = () => {
  return `SS-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
};

// Validate delivery address
const validateAddress = (address) => {
  const requiredFields = [
    "fullName",
    "phone",
    "addressLine",
    "city",
    "state",
    "postalCode",
    "country",
  ];

  if (!address || typeof address !== "object") return false;

  const hasAllFields = requiredFields.every(
    (field) =>
      typeof address[field] === "string" &&
      address[field].trim().length > 0
  );

  const phone = String(address.phone || "").replace(/[\s()+-]/g, "");

  return hasAllFields && /^\d{7,15}$/.test(phone);
};

// Send email without blocking order operations
const sendNotificationEmail = async ({
  to,
  subject,
  html,
  type,
}) => {
  try {
    await sendEmail({ to, subject, html });
    console.log(`${type} email sent successfully`);
  } catch (error) {
    console.error(`${type} email failed:`, error.message);
  }
};

// CREATE COD ORDER
const createOrder = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const address = req.body.shippingAddress;

    if (!validateAddress(address)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid complete shipping address.",
      });
    }

    let createdOrder;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: req.user._id,
      })
        .populate("items.product")
        .session(session);

      if (!cart || cart.items.length === 0) {
        const error = new Error("Your cart is empty.");
        error.statusCode = 400;
        throw error;
      }

      const orderItems = [];
      let subtotal = 0;
      let itemCount = 0;

      for (const cartItem of cart.items) {
        const product = cartItem.product;

        if (!product || !product.isActive) {
          const error = new Error(
            "One of the products in your cart is unavailable."
          );
          error.statusCode = 409;
          throw error;
        }

        if (product.cashOnDeliveryAvailable === false) {
          const error = new Error(`${product.name} is not available for cash on delivery. Choose an online payment method.`);
          error.statusCode = 400;
          throw error;
        }

        const variant = product.variants.id(cartItem.variantId);

        if (!variant) {
          const error = new Error(
            `${product.name}: selected size or color is unavailable.`
          );
          error.statusCode = 409;
          throw error;
        }

        // Atomically decrement stock
        const stockUpdate = await Product.updateOne(
          {
            _id: product._id,
            isActive: true,
            variants: {
              $elemMatch: {
                _id: cartItem.variantId,
                stock: { $gte: cartItem.quantity },
              },
            },
          },
          {
            $inc: {
              "variants.$.stock": -cartItem.quantity,
            },
          },
          { session }
        );

        if (stockUpdate.modifiedCount !== 1) {
          const error = new Error(
            `Insufficient stock for ${product.name}, size ${variant.size}.`
          );
          error.statusCode = 409;
          throw error;
        }

        const unitPrice = product.discountPrice ?? product.price;
        const itemTotal = unitPrice * cartItem.quantity;

        subtotal += itemTotal;
        itemCount += cartItem.quantity;

        orderItems.push({
          product: product._id,
          productName: product.name,
          image: product.images?.[0]?.url || "",
          variantId: cartItem.variantId,
          size: cartItem.size,
          color: cartItem.color,
          price: unitPrice,
          quantity: cartItem.quantity,
        });
      }

      const pricing = calculatePricing(subtotal, itemCount, await activePromotions());

      const [order] = await Order.create(
        [
          {
            orderNumber: generateOrderNumber(),
            user: req.user._id,
            items: orderItems,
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
            discountAmount: pricing.discountAmount,
            promotionTitle: pricing.discountLabel,
            shippingFee: pricing.shippingFee,
            totalAmount: pricing.totalAmount,
            paymentMethod: "COD",
            paymentStatus: "PENDING",
            orderStatus: "CONFIRMED",
          },
        ],
        { session }
      );

      // Clear cart after successful order creation
      await Cart.updateOne(
        { _id: cart._id },
        { $set: { items: [] } },
        { session }
      );

      createdOrder = order;
    });

    // Send order confirmation after transaction succeeds
    const emailData = orderConfirmationTemplate({
      orderNumber: createdOrder.orderNumber,
      customerName: createdOrder.shippingAddress.fullName,
      items: createdOrder.items,
      subtotal: createdOrder.subtotal,
      discountAmount: createdOrder.discountAmount,
      shippingFee: createdOrder.shippingFee,
      totalAmount: createdOrder.totalAmount,
      paymentMethod: createdOrder.paymentMethod,
    });

    sendNotificationEmail({
      to: req.user.email,
      subject: emailData.subject,
      html: emailData.html,
      type: "COD order confirmation",
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order: createdOrder,
    });

  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

// GET LOGGED-IN CUSTOMER ORDERS
const getMyOrders = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      20,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const [orders, total] = await Promise.all([
      Order.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Order.countDocuments({ user: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    next(error);
  }
};

// GET SINGLE CUSTOMER ORDER
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const returnWindowDays = Number(process.env.RETURN_WINDOW_DAYS || 7);
    const returnEligible = order.orderStatus === "DELIVERED" && !!order.deliveredAt && Date.now() - order.deliveredAt.getTime() <= returnWindowDays * 24 * 60 * 60 * 1000 && !order.returnRequest;

    res.status(200).json({
      success: true,
      order,
      returnEligible,
      returnWindowDays,
    });

  } catch (error) {
    next(error);
  }
};

// CANCEL CUSTOMER ORDER
const cancelOrder = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    let cancelledOrder;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: id,
        user: req.user._id,
      }).session(session);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      if (
        !["PENDING", "CONFIRMED"].includes(order.orderStatus) ||
        order.paymentMethod !== "COD"
      ) {
        const error = new Error(
          "This order can no longer be cancelled online."
        );
        error.statusCode = 400;
        throw error;
      }

      // Restore stock
      for (const item of order.items) {
        await Product.updateOne(
          {
            _id: item.product,
            "variants._id": item.variantId,
          },
          {
            $inc: {
              "variants.$.stock": item.quantity,
            },
          },
          { session }
        );
      }

      order.orderStatus = "CANCELLED";

      await order.save({ session });

      cancelledOrder = order;
    });

    // Send cancellation email after successful transaction
    const emailData = cancellationTemplate({
      orderNumber: cancelledOrder.orderNumber,
      customerName: cancelledOrder.shippingAddress.fullName,
      totalAmount: cancelledOrder.totalAmount,
    });

    sendNotificationEmail({
      to: req.user.email,
      subject: emailData.subject,
      html: emailData.html,
      type: "Order cancellation",
    });

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully.",
      order: cancelledOrder,
    });

  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

// ADMIN: GET ALL ORDERS
const getAllOrders = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const filter = {};

    if (req.query.status) {
      const allowedStatuses = [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
      ];

      const status = String(req.query.status).toUpperCase();

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status filter.",
        });
      }

      filter.orderStatus = status;
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE ORDER STATUS
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const status = String(req.body.status || "").toUpperCase();

    const allowedStatuses = [
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
    ];

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status update.",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.orderStatus === "CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "A cancelled order cannot be updated.",
      });
    }

    const transitions = {
      CONFIRMED: ["PROCESSING"],
      PROCESSING: ["SHIPPED"],
      SHIPPED: ["DELIVERED"],
      DELIVERED: [],
    };

    if (!transitions[order.orderStatus]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order from ${order.orderStatus} to ${status}.`,
      });
    }

    order.orderStatus = status;

    if (status === "DELIVERED") {
      order.deliveredAt = new Date();

      if (order.paymentMethod === "COD") {
        order.paymentStatus = "PAID";
      }
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated.",
      order,
    });

  } catch (error) {
    next(error);
  }
};


const requestReturn = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid order ID." });
    const reason = String(req.body.reason || "").trim();
    if (reason.length < 5 || reason.length > 1000) return res.status(400).json({ success: false, message: "Tell us why you are returning this order (5 to 1,000 characters)." });
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    const deliveredAt = order.deliveredAt;
    const returnDays = Number(process.env.RETURN_WINDOW_DAYS || 7);
    if (order.orderStatus !== "DELIVERED" || !deliveredAt || Date.now() - deliveredAt.getTime() > returnDays * 24 * 60 * 60 * 1000) return res.status(400).json({ success: false, message: `Returns can be requested within ${returnDays} days of delivery.` });
    if (order.returnRequest) return res.status(409).json({ success: false, message: "A return request already exists for this order." });
    order.returnRequest = { status: "REQUESTED", reason, requestedAt: new Date(), updatedAt: new Date() };
    await order.save();
    const mail = returnTemplate({ orderNumber: order.orderNumber, customerName: order.shippingAddress.fullName, status: "received" });
    sendNotificationEmail({ to: req.user.email, subject: mail.subject, html: mail.html, type: "Return request" });
    return res.status(201).json({ success: true, message: "Return request received. Our team will review it.", order });
  } catch (error) { next(error); }
};

const getReturnRequests = async (req, res, next) => {
  try {
    const orders = await Order.find({ "returnRequest.status": { $exists: true } }).populate("user", "name email").sort({ "returnRequest.requestedAt": -1 });
    return res.json({ success: true, orders });
  } catch (error) { next(error); }
};

const updateReturnRequest = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid order ID." });
    const status = String(req.body.status || "").toUpperCase();
    const note = String(req.body.adminNote || "").trim().slice(0, 500);
    if (!["APPROVED", "REJECTED"].includes(status)) return res.status(400).json({ success: false, message: "Return requests can be approved or rejected." });
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order?.returnRequest) return res.status(404).json({ success: false, message: "Return request not found." });
    if (order.returnRequest.status !== "REQUESTED") return res.status(409).json({ success: false, message: "This return request has already been reviewed." });
    order.returnRequest.status = status;
    order.returnRequest.updatedAt = new Date();
    order.returnRequest.adminNote = note;
    await order.save();
    const mail = returnTemplate({ orderNumber: order.orderNumber, customerName: order.shippingAddress.fullName, status: status.toLowerCase(), reason: note });
    sendNotificationEmail({ to: order.user.email, subject: mail.subject, html: mail.html, type: "Return review" });
    return res.json({ success: true, message: `Return request ${status.toLowerCase()}.`, order });
  } catch (error) { next(error); }
};
module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  requestReturn,
  getReturnRequests,
  updateReturnRequest,
};
