
const express = require("express");
const { protect } = require("../middleware/authMiddleware");

const {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");

const router = express.Router();

// Every cart operation requires authentication
router.use(protect);

router.get("/", getCart);
router.post("/add", addToCart);
router.patch("/item/:itemId", updateCartItem);
router.delete("/item/:itemId", removeCartItem);
router.delete("/clear", clearCart);

module.exports = router;
