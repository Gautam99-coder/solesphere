const mongoose = require("mongoose");

const promotionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 80 },
  message: { type: String, required: true, trim: true, maxlength: 240 },
  imageUrl: { type: String, default: "", trim: true },
  ctaLabel: { type: String, default: "Explore the offer", trim: true, maxlength: 32 },
  ctaUrl: { type: String, default: "/shop", trim: true, maxlength: 200 },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  discountAmount: { type: Number, default: 0, min: 0, max: 50000 },
  minimumSubtotal: { type: Number, default: 0, min: 0 },
  minimumItems: { type: Number, default: 0, min: 0, max: 100 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

promotionSchema.index({ isActive: 1, startsAt: 1, endsAt: 1 });
module.exports = mongoose.model("Promotion", promotionSchema);
