const Promotion = require("../models/Promotion");

const SHIPPING_FREE_THRESHOLD = 1999;
const SHIPPING_FEE = 99;
const BUNDLE_MIN_ITEMS = 2;
const BUNDLE_MIN_SUBTOTAL = 1500;
const BUNDLE_DISCOUNT = 100;

const activePromotions = (now = new Date()) => Promotion.find({
  isActive: true,
  startsAt: { $lte: now },
  endsAt: { $gt: now },
}).sort({ createdAt: -1 }).lean();

const calculatePricing = (subtotal, itemCount, promotions = []) => {
  const bundleEligible = itemCount >= BUNDLE_MIN_ITEMS && subtotal >= BUNDLE_MIN_SUBTOTAL;
  const bundle = bundleEligible ? BUNDLE_DISCOUNT : 0;
  const campaign = promotions
    .filter((promotion) => itemCount >= promotion.minimumItems && subtotal >= promotion.minimumSubtotal)
    .sort((a, b) => b.discountAmount - a.discountAmount)[0];
  const campaignDiscount = campaign?.discountAmount || 0;
  const discountAmount = Math.min(subtotal, Math.max(bundle, campaignDiscount));
  const shippingFee = subtotal >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_FEE;
  return {
    subtotal,
    discountAmount,
    discountLabel: campaignDiscount > bundle ? campaign.title : bundle ? "Multi-pair offer" : "",
    shippingFee,
    totalAmount: Math.max(0, subtotal - discountAmount) + shippingFee,
  };
};

module.exports = {
  activePromotions,
  calculatePricing,
  SHIPPING_FREE_THRESHOLD,
  SHIPPING_FEE,
  BUNDLE_MIN_ITEMS,
  BUNDLE_MIN_SUBTOTAL,
  BUNDLE_DISCOUNT,
};
