
const mongoose = require("mongoose");

const Review = require("../models/Reviews");
const Product = require("../models/Product");
const Order = require("../models/Order");

// Recalculate average rating using approved reviews only
const updateProductRating = async (productId) => {
  const result = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
        isApproved: true,
      },
    },
    {
      $group: {
        _id: "$product",
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  const ratings = result.length > 0
    ? Number(result[0].averageRating.toFixed(1))
    : 0;

  const numReviews = result.length > 0
    ? result[0].totalReviews
    : 0;

  await Product.findByIdAndUpdate(productId, {
    $set: {
      ratings,
      numReviews,
    },
  });
};

// CREATE REVIEW
// POST /api/products/:id/reviews
const createReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const productId = req.params.id;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a whole number between 1 and 5.",
      });
    }

    if (
      typeof comment !== "string" ||
      comment.trim().length < 5 ||
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Comment must contain 5 to 1000 characters.",
      });
    }

    // Check whether this customer has received this product
    const deliveredOrder = await Order.findOne({
      user: req.user._id,
      orderStatus: "DELIVERED",
      "items.product": productId,
    });

    if (!deliveredOrder) {
      return res.status(403).json({
        success: false,
        message:
          "You can review this product only after it has been delivered to you.",
      });
    }

    // Prevent duplicate reviews
    const existingReview = await Review.findOne({
      product: productId,
      user: req.user._id,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product.",
      });
    }

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      rating: numericRating,
      comment: comment.trim(),
    });

    await updateProductRating(productId);

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      review,
    });
  } catch (error) {
    // Handle duplicate-key race condition
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product.",
      });
    }

    next(error);
  }
};

// GET PRODUCT REVIEWS
// GET /api/products/:id/reviews
const getProductReviews = async (req, res, next) => {
  try {
    const productId = req.params.id;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const reviews = await Review.find({
      product: productId,
      isApproved: true,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalReviews: reviews.length,
      averageRating: product.ratings,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE OWN REVIEW
// PUT /api/products/reviews/:reviewId
const updateReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    if (!mongoose.isValidObjectId(req.params.reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const review = await Review.findOne({
      _id: req.params.reviewId,
      user: req.user._id,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you are not authorized.",
      });
    }

    if (rating !== undefined) {
      const numericRating = Number(rating);

      if (
        !Number.isInteger(numericRating) ||
        numericRating < 1 ||
        numericRating > 5
      ) {
        return res.status(400).json({
          success: false,
          message: "Rating must be a whole number between 1 and 5.",
        });
      }

      review.rating = numericRating;
    }

    if (comment !== undefined) {
      if (
        typeof comment !== "string" ||
        comment.trim().length < 5 ||
        comment.trim().length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Comment must contain 5 to 1000 characters.",
        });
      }

      review.comment = comment.trim();
    }

    // Require admin approval again after an edit
    review.isApproved = false;

    await review.save();
    await updateProductRating(review.product);

    return res.status(200).json({
      success: true,
      message: "Review updated and submitted for approval.",
      review,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE OWN REVIEW
// DELETE /api/products/reviews/:reviewId
const deleteReview = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const review = await Review.findOneAndDelete({
      _id: req.params.reviewId,
      user: req.user._id,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you are not authorized.",
      });
    }

    await updateProductRating(review.product);

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: GET PENDING REVIEWS
// GET /api/products/admin/reviews/pending
const getPendingReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({
      isApproved: false,
    })
      .populate("user", "name email")
      .populate("product", "name images")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalReviews: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: APPROVE OR REJECT REVIEW
// PATCH /api/products/admin/reviews/:reviewId/moderate
const moderateReview = async (req, res, next) => {
  try {
    const { isApproved } = req.body;

    if (typeof isApproved !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isApproved must be true or false.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const review = await Review.findById(req.params.reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    review.isApproved = isApproved;
    await review.save();

    await updateProductRating(review.product);

    return res.status(200).json({
      success: true,
      message: isApproved
        ? "Review approved successfully."
        : "Review rejected successfully.",
      review,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
  getPendingReviews,
  moderateReview,
};
