const mongoose = require("mongoose");

const heroSlideSchema = new mongoose.Schema(
  {
    kicker: { type: String, trim: true, default: "SOLESPHERE / SEASON 01" },
    title: { type: String, trim: true, required: true, maxlength: 60 },
    highlight: { type: String, trim: true, default: "" },
    subtitle: { type: String, trim: true, default: "", maxlength: 240 },
    imageUrl: { type: String, trim: true, default: "" },
    ctaLabel: { type: String, trim: true, default: "Shop collection" },
    ctaUrl: { type: String, trim: true, default: "/shop" },
    secondaryLabel: { type: String, trim: true, default: "Explore drops" },
    secondaryUrl: { type: String, trim: true, default: "/collections" },
    badge: { type: String, trim: true, default: "NEW DROP" },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const adBannerSchema = new mongoose.Schema(
  {
    placement: {
      type: String,
      enum: ["top_strip", "mid_page", "editorial", "bottom_banner"],
      default: "mid_page",
    },
    kicker: { type: String, trim: true, default: "LIMITED OFFER" },
    title: { type: String, trim: true, required: true, maxlength: 100 },
    subtitle: { type: String, trim: true, default: "", maxlength: 260 },
    imageUrl: { type: String, trim: true, default: "" },
    ctaLabel: { type: String, trim: true, default: "Shop now" },
    ctaUrl: { type: String, trim: true, default: "/shop" },
    badge: { type: String, trim: true, default: "AD" },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const storefrontConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    announcementBar: {
      enabled: { type: Boolean, default: true },
      messages: {
        type: [String],
        default: [
          "FREE SHIPPING ON ORDERS ABOVE ₹1,999",
          "FLAT ₹100 OFF ON 2+ PAIRS",
          "NEW SEASON ARRIVALS LIVE NOW",
        ],
      },
    },
    heroSlides: { type: [heroSlideSchema], default: [] },
    popupAd: {
      enabled: { type: Boolean, default: true },
      title: { type: String, trim: true, default: "Step into the New Season" },
      subtitle: { type: String, trim: true, default: "EXCLUSIVE WELCOME OFFER" },
      message: {
        type: String,
        trim: true,
        default:
          "Enjoy extra ₹250 off on orders above ₹2,499 plus free express delivery across India.",
      },
      couponCode: { type: String, trim: true, default: "SOLE250" },
      discountText: { type: String, trim: true, default: "FLAT ₹250 OFF" },
      imageUrl: {
        type: String,
        trim: true,
        default:
          "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
      },
      ctaLabel: { type: String, trim: true, default: "Shop New Arrivals" },
      ctaUrl: { type: String, trim: true, default: "/shop?onSale=true" },
      delaySeconds: { type: Number, default: 3, min: 0, max: 60 },
      showOncePerSession: { type: Boolean, default: true },
    },
    adBanners: { type: [adBannerSchema], default: [] },
    homeSections: {
      showCollections: { type: Boolean, default: true },
      showBrands: { type: Boolean, default: true },
      showNewArrivals: { type: Boolean, default: true },
      showBestSellers: { type: Boolean, default: true },
      showCraft: { type: Boolean, default: true },
      showManifesto: { type: Boolean, default: true },
      showReviews: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StorefrontConfig", storefrontConfigSchema);
