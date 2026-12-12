const express = require("express");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const {
  getPublicStorefront,
  getAdminStorefront,
  updateAdminStorefront,
} = require("../controllers/storefrontController");

const router = express.Router();

router.get("/", getPublicStorefront);
router.get("/admin", protect, adminOnly, getAdminStorefront);
router.put("/admin", protect, adminOnly, updateAdminStorefront);

module.exports = router;
