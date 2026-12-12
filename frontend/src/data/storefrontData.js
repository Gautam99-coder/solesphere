export const PRICE_RANGES = [
  { label: "Under ₹2,000", min: "", max: "1999" },
  { label: "₹2,000 – ₹3,999", min: "2000", max: "3999" },
  { label: "₹4,000 – ₹5,999", min: "4000", max: "5999" },
  { label: "₹6,000 – ₹7,999", min: "6000", max: "7999" },
  { label: "Above ₹8,000", min: "8000", max: "" },
];

export const COLOR_SWATCHES = [
  { name: "Black", hex: "#111111" },
  { name: "Brown", hex: "#6f4124" },
  { name: "Tan", hex: "#d2b48c" },
  { name: "White", hex: "#f7f7f5", border: true },
  { name: "Blue", hex: "#254edb" },
  { name: "Grey", hex: "#8e9299" },
  { name: "Orange", hex: "#ff6a00" },
  { name: "Red", hex: "#c82829" },
];

export const BRAND_DIRECTORY = [
  { name: "SoleSphere", tagline: "Originals & Street", mark: "SOLESPHERE" },
  { name: "Nike", tagline: "Performance & Air", mark: "NIKE" },
  { name: "Puma", tagline: "Sportstyle & Speed", mark: "PUMA" },
  { name: "Clarks", tagline: "Crafted Formals", mark: "CLARKS" },
  { name: "Skechers", tagline: "All-Day Cushion", mark: "SKECHERS" },
  { name: "Crocs", tagline: "Easy Comfort", mark: "CROCS" },
  { name: "Adidas", tagline: "Three Stripes", mark: "ADIDAS" },
  { name: "New Balance", tagline: "Heritage Runners", mark: "NEW BALANCE" },
];

export const MEGA_NAV_ITEMS = [
  {
    id: "men",
    label: "MEN",
    to: "/shop?gender=Men",
    type: "columns",
    columns: [
      {
        heading: "MEN'S TRENDING",
        links: [
          { label: "New Arrivals", to: "/shop?gender=Men&sort=newest" },
          { label: "Best Sellers", to: "/shop?gender=Men&sort=popular" },
          { label: "Premium Collection", to: "/shop?gender=Men&featured=true", badge: "Trending" },
          { label: "On Sale", to: "/shop?gender=Men&onSale=true", badge: "Offer" },
        ],
      },
      {
        heading: "MEN'S OCCASION",
        links: [
          { label: "Casual", to: "/shop?gender=Men&occasion=Casual" },
          { label: "Streetwear", to: "/shop?gender=Men&occasion=Streetwear" },
          { label: "Formal", to: "/shop?gender=Men&occasion=Formal" },
          { label: "Party", to: "/shop?gender=Men&occasion=Party" },
          { label: "Sports", to: "/shop?gender=Men&occasion=Sports" },
          { label: "Everyday", to: "/shop?gender=Men&occasion=Everyday" },
        ],
      },
      {
        heading: "MEN SHOE TYPE",
        links: [
          { label: "Sneakers", to: "/shop?gender=Men&category=Sneakers" },
          { label: "Running Shoes", to: "/shop?gender=Men&category=Running" },
          { label: "Casual Shoes", to: "/shop?gender=Men&category=Casual" },
          { label: "Formal Shoes", to: "/shop?gender=Men&category=Formal" },
          { label: "Sports & Trainers", to: "/shop?gender=Men&category=Sports" },
          { label: "Boots", to: "/shop?gender=Men&category=Boots" },
          { label: "Sandals & Floaters", to: "/shop?gender=Men&category=Sandals" },
        ],
      },
      {
        heading: "BRANDS",
        links: BRAND_DIRECTORY.map((b) => ({
          label: b.name,
          to: `/shop?gender=Men&brand=${encodeURIComponent(b.name)}`,
        })),
      },
    ],
    genderParam: "Men",
  },
  {
    id: "women",
    label: "WOMEN",
    to: "/shop?gender=Women",
    type: "columns",
    columns: [
      {
        heading: "WOMEN'S TRENDING",
        links: [
          { label: "New Arrivals", to: "/shop?gender=Women&sort=newest" },
          { label: "Best Sellers", to: "/shop?gender=Women&sort=popular" },
          { label: "Studio Edit", to: "/shop?gender=Women&featured=true", badge: "Trending" },
          { label: "Festive & Sale", to: "/shop?gender=Women&onSale=true", badge: "Offer" },
        ],
      },
      {
        heading: "WOMEN'S OCCASION",
        links: [
          { label: "Casual", to: "/shop?gender=Women&occasion=Casual" },
          { label: "Party", to: "/shop?gender=Women&occasion=Party" },
          { label: "Formal", to: "/shop?gender=Women&occasion=Formal" },
          { label: "Sports", to: "/shop?gender=Women&occasion=Sports" },
          { label: "Everyday", to: "/shop?gender=Women&occasion=Everyday" },
        ],
      },
      {
        heading: "WOMEN SHOE TYPE",
        links: [
          { label: "Sneakers", to: "/shop?gender=Women&category=Sneakers" },
          { label: "Running", to: "/shop?gender=Women&category=Running" },
          { label: "Casuals & Slip-ons", to: "/shop?gender=Women&category=Casual" },
          { label: "Sandals", to: "/shop?gender=Women&category=Sandals" },
          { label: "Boots", to: "/shop?gender=Women&category=Boots" },
          { label: "Formals", to: "/shop?gender=Women&category=Formal" },
        ],
      },
      {
        heading: "BRANDS",
        links: BRAND_DIRECTORY.map((b) => ({
          label: b.name,
          to: `/shop?gender=Women&brand=${encodeURIComponent(b.name)}`,
        })),
      },
    ],
    genderParam: "Women",
  },
  {
    id: "kids",
    label: "KIDS",
    to: "/shop?gender=Kids",
    type: "columns",
    columns: [
      {
        heading: "KIDS' TRENDING",
        links: [
          { label: "New Arrivals", to: "/shop?gender=Kids&sort=newest" },
          { label: "Best Sellers", to: "/shop?gender=Kids&sort=popular" },
          { label: "Playtime Picks", to: "/shop?gender=Kids&featured=true", badge: "Trending" },
        ],
      },
      {
        heading: "KIDS' OCCASION",
        links: [
          { label: "Casual", to: "/shop?gender=Kids&occasion=Casual" },
          { label: "Sports & School", to: "/shop?gender=Kids&occasion=Sports" },
          { label: "Party", to: "/shop?gender=Kids&occasion=Party" },
        ],
      },
      {
        heading: "KIDS SHOE TYPE",
        links: [
          { label: "Sneakers", to: "/shop?gender=Kids&category=Sneakers" },
          { label: "Sports", to: "/shop?gender=Kids&category=Sports" },
          { label: "Sandals & Clogs", to: "/shop?gender=Kids&category=Sandals" },
          { label: "Casual", to: "/shop?gender=Kids&category=Casual" },
        ],
      },
      {
        heading: "POPULAR BRANDS",
        links: ["SoleSphere", "Crocs", "Skechers", "Puma", "Nike"].map((name) => ({
          label: name,
          to: `/shop?gender=Kids&brand=${encodeURIComponent(name)}`,
        })),
      },
    ],
    genderParam: "Kids",
  },
  {
    id: "footwear",
    label: "FOOTWEAR",
    to: "/shop",
    type: "columns",
    columns: [
      {
        heading: "SHOP BY CATEGORY",
        links: [
          { label: "All Footwear", to: "/shop" },
          { label: "Sneakers", to: "/shop?category=Sneakers", badge: "Hot" },
          { label: "Running", to: "/shop?category=Running" },
          { label: "Casual", to: "/shop?category=Casual" },
          { label: "Formal", to: "/shop?category=Formal" },
          { label: "Sports", to: "/shop?category=Sports" },
          { label: "Sandals", to: "/shop?category=Sandals" },
          { label: "Boots", to: "/shop?category=Boots" },
        ],
      },
      {
        heading: "BY OCCASION",
        links: [
          { label: "Streetwear", to: "/shop?occasion=Streetwear" },
          { label: "Everyday Essentials", to: "/shop?occasion=Everyday" },
          { label: "Office & Formal", to: "/shop?occasion=Formal" },
          { label: "Gym & Training", to: "/shop?occasion=Sports" },
          { label: "Weekend & Party", to: "/shop?occasion=Party" },
        ],
      },
      {
        heading: "BY GENDER",
        links: [
          { label: "Men's Footwear", to: "/shop?gender=Men" },
          { label: "Women's Footwear", to: "/shop?gender=Women" },
          { label: "Kids' Footwear", to: "/shop?gender=Kids" },
          { label: "Unisex Drops", to: "/shop?gender=Unisex" },
        ],
      },
      {
        heading: "CURATED EDITS",
        links: [
          { label: "New Arrivals", to: "/new-arrivals" },
          { label: "Best Sellers", to: "/shop?sort=popular" },
          { label: "Top Rated", to: "/shop?sort=rating" },
          { label: "Featured Drops", to: "/shop?featured=true", badge: "Trending" },
        ],
      },
    ],
    genderParam: "",
  },
  {
    id: "brands",
    label: "BRANDS",
    to: "/shop",
    type: "brands",
  },
  {
    id: "sale",
    label: "SALE",
    to: "/shop?onSale=true",
    type: "direct",
    highlight: true,
  },
  {
    id: "new-arrival",
    label: "NEW ARRIVAL",
    to: "/new-arrivals",
    type: "direct",
  },
  {
    id: "best-sellers",
    label: "BEST SELLERS",
    to: "/shop?sort=popular",
    type: "direct",
  },
  {
    id: "collections",
    label: "FEATURED COLLECTIONS",
    to: "/collections",
    type: "direct",
  },
];

export const DEFAULT_STOREFRONT = {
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
      _id: "slide-1",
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
      _id: "slide-2",
      kicker: "FESTIVE & FORMAL EDIT / 02",
      title: "CRAFTED FOR",
      highlight: "EVERY OCCASION.",
      subtitle:
        "From sharp oxfords and sleek loafers to cushioned city sneakers — built to move with you.",
      imageUrl:
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1600&q=85",
      ctaLabel: "Shop Formal & Casual",
      ctaUrl: "/shop?occasion=Formal",
      secondaryLabel: "New arrivals",
      secondaryUrl: "/new-arrivals",
      badge: "TRENDING EDIT",
      isActive: true,
      order: 1,
    },
    {
      _id: "slide-3",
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
      _id: "ad-1",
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
      _id: "ad-2",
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

export const STOREFRONT_STORAGE_KEY = "solesphere_storefront_override";

export function loadLocalStorefrontOverride() {
  try {
    const raw = localStorage.getItem(STOREFRONT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalStorefrontOverride(config) {
  try {
    localStorage.setItem(STOREFRONT_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}
