
const express = require("express");

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
  getPendingReviews,
  moderateReview,
} = require("../controllers/reviewController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Admin review moderation
router.get(
  "/admin/reviews/pending",
  protect,
  adminOnly,
  getPendingReviews
);

router.patch(
  "/admin/reviews/:reviewId/moderate",
  protect,
  adminOnly,
  moderateReview
);

// Customer review management
router.put(
  "/reviews/:reviewId",
  protect,
  updateReview
);

router.delete(
  "/reviews/:reviewId",
  protect,
  deleteReview
);

// Product reviews
router.get("/:id/reviews", getProductReviews);

router.post(
  "/:id/reviews",
  protect,
  createReview
);

// Public product routes
router.get("/", getProducts);
router.get("/:id", getProductById);

// Admin product routes
router.post(
  "/",
  protect,
  adminOnly,
  upload.array("images", 5),
  createProduct
);

router.put(
  "/:id",
  protect,
  adminOnly,
  upload.array("images", 5),
  updateProduct
);

router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteProduct
);

module.exports = router;
