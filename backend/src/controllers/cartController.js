
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// Calculate cart prices using database values
const formatCart = (cart) => {
  const items = cart.items.map((item) => {
    const product = item.product;

    const unitPrice =
      product.discountPrice ?? product.price;

    return {
      _id: item._id,
      product: {
        _id: product._id,
        name: product.name,
        brand: product.brand,
        images: product.images,
        price: product.price,
        discountPrice: product.discountPrice,
        cashOnDeliveryAvailable: product.cashOnDeliveryAvailable !== false,
      },
      variantId: item.variantId,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      unitPrice,
      itemTotal: unitPrice * item.quantity,
    };
  });

  const subtotal = items.reduce(
    (total, item) => total + item.itemTotal,
    0
  );

  return {
    _id: cart._id,
    items,
    totalItems: items.reduce(
      (total, item) => total + item.quantity,
      0
    ),
    subtotal,
    total: subtotal,
  };
};

// Get or create user's cart
const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    try {
      cart = await Cart.create({
        user: userId,
        items: [],
      });
    } catch (error) {
      // Handle concurrent cart creation
      if (error.code !== 11000) throw error;
      cart = await Cart.findOne({ user: userId });
    }
  }

  return cart;
};

// ADD TO CART
const addToCart = async (req, res) => {
  const { productId, variantId, quantity = 1 } = req.body;

  if (
    !mongoose.isValidObjectId(productId) ||
    !mongoose.isValidObjectId(variantId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid product or variant ID",
    });
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    return res.status(400).json({
      success: false,
      message: "Quantity must be between 1 and 20",
    });
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  const variant = product.variants.id(variantId);

  if (!variant) {
    return res.status(404).json({
      success: false,
      message: "Selected size/color variant not found",
    });
  }

  if (variant.stock < quantity) {
    return res.status(400).json({
      success: false,
      message: `Only ${variant.stock} items available`,
    });
  }

  const cart = await getOrCreateCart(req.user._id);

  const existingItem = cart.items.find(
    (item) =>
      item.product.toString() === productId &&
      item.variantId.toString() === variantId
  );

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;

    if (newQuantity > variant.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${variant.stock} items available`,
      });
    }

    existingItem.quantity = newQuantity;
  } else {
    cart.items.push({
      product: productId,
      variantId,
      size: variant.size,
      color: variant.color,
      quantity,
    });
  }

  await cart.save();

  const populatedCart = await Cart.findById(cart._id)
    .populate("items.product");

  return res.status(200).json({
    success: true,
    message: "Product added to cart",
    cart: formatCart(populatedCart),
  });
};

// GET CART
const getCart = async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);

  const populatedCart = await Cart.findById(cart._id)
    .populate("items.product");

  return res.json({
    success: true,
    cart: formatCart(populatedCart),
  });
};

// UPDATE QUANTITY
const updateCartItem = async (req, res) => {
  const { quantity } = req.body;
  const { itemId } = req.params;

  if (!mongoose.isValidObjectId(itemId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid cart item ID",
    });
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    return res.status(400).json({
      success: false,
      message: "Quantity must be between 1 and 20",
    });
  }

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    return res.status(404).json({
      success: false,
      message: "Cart not found",
    });
  }

  const item = cart.items.id(itemId);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Cart item not found",
    });
  }

  const product = await Product.findOne({
    _id: item.product,
    isActive: true,
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product is unavailable",
    });
  }

  const variant = product.variants.id(item.variantId);

  if (!variant || variant.stock < quantity) {
    return res.status(400).json({
      success: false,
      message: "Requested quantity is unavailable",
    });
  }

  item.quantity = quantity;

  await cart.save();

  const populatedCart = await Cart.findById(cart._id)
    .populate("items.product");

  return res.json({
    success: true,
    message: "Cart quantity updated",
    cart: formatCart(populatedCart),
  });
};

// REMOVE CART ITEM
const removeCartItem = async (req, res) => {
  const { itemId } = req.params;

  if (!mongoose.isValidObjectId(itemId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid cart item ID",
    });
  }

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    return res.status(404).json({
      success: false,
      message: "Cart not found",
    });
  }

  const item = cart.items.id(itemId);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Cart item not found",
    });
  }

  item.deleteOne();

  await cart.save();

  const populatedCart = await Cart.findById(cart._id)
    .populate("items.product");

  return res.json({
    success: true,
    message: "Item removed from cart",
    cart: formatCart(populatedCart),
  });
};

// CLEAR CART
const clearCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    return res.json({
      success: true,
      message: "Cart is already empty",
    });
  }

  cart.items = [];
  await cart.save();

  return res.json({
    success: true,
    message: "Cart cleared successfully",
  });
};

module.exports = {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
