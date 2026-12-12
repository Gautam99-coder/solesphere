const StorefrontConfig = require("../models/StorefrontConfig");

const DEFAULT_STOREFRONT = {
  key: "default",
  announcementBar: {
    enabled: true,
    messages: [
      "FREE SHIPPING ON ORDERS ABOVE ₹1,999",
      "FLAT ₹100 OFF ON 2+ PAIRS",
      "NEW SEASON ARRIVALS LIVE NOW",
    ],
  },
  heroSlides: [
    {
      kicker: "SOLESPHERE / FOOTWEAR 01",
      title: "STEP INTO",
      highlight: "YOUR OWN.",
      subtitle:
        "Street-ready silhouettes. Uncompromising comfort. A statement in every step.",
      imageUrl:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1600&q=85",
      ctaLabel: "Shop collection",
      ctaUrl: "/shop",
      secondaryLabel: "Explore collections",
      secondaryUrl: "/collections",
      badge: "SS — 001 / EVERYDAY MOVEMENT",
      isActive: true,
      order: 0,
    },
    {
      kicker: "FESTIVE & FORMAL EDIT / 02",
      title: "CRAFTED FOR",
      highlight: "EVERY OCCASION.",
      subtitle:
        "From sharp oxfords and sleek loafers to cushioned city sneakers — built to move with you.",
      imageUrl:
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1600&q=85",
      ctaLabel: "Shop Men & Women",
      ctaUrl: "/shop?occasion=Formal",
      secondaryLabel: "New arrivals",
      secondaryUrl: "/new-arrivals",
      badge: "TRENDING EDIT",
      isActive: true,
      order: 1,
    },
    {
      kicker: "END OF SEASON / UP TO 30% OFF",
      title: "THE ARCHIVE",
      highlight: "SALE IS LIVE.",
      subtitle:
        "Limited pairs across Nike, Puma, Clarks, Skechers, and SoleSphere originals.",
      imageUrl:
        "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1600&q=85",
      ctaLabel: "Shop the sale",
      ctaUrl: "/shop?onSale=true",
      secondaryLabel: "View best sellers",
      secondaryUrl: "/shop?sort=popular",
      badge: "LIMITED TIME OFFER",
      isActive: true,
      order: 2,
    },
  ],
  popupAd: {
    enabled: true,
    title: "Step into the New Season",
    subtitle: "EXCLUSIVE WELCOME OFFER",
    message:
      "Enjoy extra ₹250 off on orders above ₹2,499 plus free express delivery across India.",
    couponCode: "SOLE250",
    discountText: "FLAT ₹250 OFF",
    imageUrl:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    ctaLabel: "Shop Sale & Drops",
    ctaUrl: "/shop?onSale=true",
    delaySeconds: 3,
    showOncePerSession: true,
  },
  adBanners: [
    {
      placement: "mid_page",
      kicker: "SPONSORED / BRAND SPOTLIGHT",
      title: "RUN FURTHER WITH PERFORMANCE SERIES",
      subtitle:
        "Engineered cushioning and breathable knit uppers for daily miles and weekend tempo runs.",
      imageUrl:
        "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=1600&q=85",
      ctaLabel: "Shop Running",
      ctaUrl: "/shop?category=Running",
      badge: "FEATURED AD",
      isActive: true,
    },
    {
      placement: "bottom_banner",
      kicker: "MULTI-PAIR BUNDLE",
      title: "BUY 2+ PAIRS, SAVE INSTANTLY",
      subtitle:
        "Automatic ₹100 bundle savings at checkout plus free shipping on orders above ₹1,999.",
      imageUrl:
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1600&q=85",
      ctaLabel: "Build your rotation",
      ctaUrl: "/shop",
      badge: "BUNDLE OFFER",
      isActive: true,
    },
  ],
  homeSections: {
    showCollections: true,
    showBrands: true,
    showNewArrivals: true,
    showBestSellers: true,
    showCraft: true,
    showManifesto: true,
    showReviews: true,
  },
};

const getOrCreateConfig = async () => {
  let config = await StorefrontConfig.findOne({ key: "default" }).lean();
  if (!config) {
    const created = await StorefrontConfig.create(DEFAULT_STOREFRONT);
    config = created.toObject();
  }
  return config;
};

const getPublicStorefront = async (req, res, next) => {
  try {
    const config = await getOrCreateConfig();
    const activeSlides = (config.heroSlides || [])
      .filter((slide) => slide.isActive !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    const activeBanners = (config.adBanners || []).filter(
      (banner) => banner.isActive !== false
    );
    res.json({
      success: true,
      storefront: {
        ...config,
        heroSlides: activeSlides,
        adBanners: activeBanners,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAdminStorefront = async (req, res, next) => {
  try {
    const config = await getOrCreateConfig();
    res.json({ success: true, storefront: config });
  } catch (error) {
    next(error);
  }
};

const updateAdminStorefront = async (req, res, next) => {
  try {
    const {
      announcementBar,
      heroSlides,
      popupAd,
      adBanners,
      homeSections,
    } = req.body || {};

    const update = {};
    if (announcementBar) update.announcementBar = announcementBar;
    if (Array.isArray(heroSlides)) update.heroSlides = heroSlides;
    if (popupAd) update.popupAd = popupAd;
    if (Array.isArray(adBanners)) update.adBanners = adBanners;
    if (homeSections) update.homeSections = homeSections;

    const config = await StorefrontConfig.findOneAndUpdate(
      { key: "default" },
      { $set: update },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.json({
      success: true,
      message: "Storefront configuration updated.",
      storefront: config,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicStorefront,
  getAdminStorefront,
  updateAdminStorefront,
};
