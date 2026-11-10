const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  requestReturn,
  getReturnRequests,
  updateReturnRequest,
} = require("../controllers/orderController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Customer routes
router.use(protect);

router.post("/", createOrder);
router.get("/my-orders", getMyOrders);
router.get("/my-orders/:id", getOrderById);
router.patch("/:id/cancel", cancelOrder);
router.post("/:id/return", requestReturn);

// Admin routes
router.get("/admin/all", adminOnly, getAllOrders);
router.patch("/admin/:id/status", adminOnly, updateOrderStatus);
router.get("/admin/returns", adminOnly, getReturnRequests);
router.patch("/admin/:id/return", adminOnly, updateReturnRequest);

module.exports = router;