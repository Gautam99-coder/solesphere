
const mongoose = require("mongoose");
const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

// GET WISHLIST
const getWishlist = async (req, res) => {
  const wishlist = await Wishlist.findOne({
    user: req.user._id,
  }).populate({
    path: "products",
    match: { isActive: true },
  });

  return res.json({
    success: true,
    products: wishlist?.products || [],
  });
};

// ADD TO WISHLIST
const addToWishlist = async (req, res) => {
  const { productId } = req.body;

  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",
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

  let wishlist = await Wishlist.findOne({
    user: req.user._id,
  });

  if (!wishlist) {
    try {
      wishlist = await Wishlist.create({
        user: req.user._id,
        products: [productId],
      });
    } catch (error) {
      if (error.code !== 11000) throw error;

      wishlist = await Wishlist.findOne({
        user: req.user._id,
      });
    }
  } else if (
    !wishlist.products.some(
      (id) => id.toString() === productId
    )
  ) {
    wishlist.products.push(productId);
    await wishlist.save();
  }

  return res.status(200).json({
    success: true,
    message: "Product added to wishlist",
    wishlist,
  });
};

// REMOVE FROM WISHLIST
const removeFromWishlist = async (req, res) => {
  const { productId } = req.params;

  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }

  const wishlist = await Wishlist.findOne({
    user: req.user._id,
  });

  if (!wishlist) {
    return res.status(404).json({
      success: false,
      message: "Wishlist not found",
    });
  }

  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId
  );

  await wishlist.save();

  return res.json({
    success: true,
    message: "Product removed from wishlist",
  });
};

// CLEAR WISHLIST
const clearWishlist = async (req, res) => {
  const wishlist = await Wishlist.findOne({
    user: req.user._id,
  });

  if (wishlist) {
    wishlist.products = [];
    await wishlist.save();
  }

  return res.json({
    success: true,
    message: "Wishlist cleared successfully",
  });
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
};
