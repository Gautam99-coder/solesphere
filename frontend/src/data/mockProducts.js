export const MOCK_PRODUCTS = [
  {
    _id: "mock-1",
    name: "After Hours Runner",
    brand: "SoleSphere",
    category: "Running",
    gender: "Men",
    occasion: ["Sports", "Everyday"],
    price: 6499,
    discountPrice: 5799,
    description: "Built for long city miles with a responsive cushioned sole and breathable mesh upper.",
    images: [{ url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m1-7", size: "7", color: "Red", stock: 8 },
      { _id: "m1-8", size: "8", color: "Black", stock: 6 },
      { _id: "m1-9", size: "9", color: "Orange", stock: 5 },
      { _id: "m1-10", size: "10", color: "Black", stock: 4 },
    ],
    tags: ["running", "daily"],
    featured: true,
    ratings: 4.8,
    numReviews: 42,
    totalSold: 120,
  },
  {
    _id: "mock-2",
    name: "Concrete Low",
    brand: "SoleSphere",
    category: "Sneakers",
    gender: "Unisex",
    occasion: ["Streetwear", "Casual"],
    price: 5999,
    discountPrice: null,
    description: "A clean low profile sneaker with a durable cupsole and easy everyday comfort.",
    images: [{ url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m2-6", size: "6", color: "White", stock: 7 },
      { _id: "m2-7", size: "7", color: "Tan", stock: 9 },
      { _id: "m2-8", size: "8", color: "White", stock: 10 },
      { _id: "m2-9", size: "9", color: "Grey", stock: 5 },
    ],
    tags: ["streetwear", "low-top"],
    featured: true,
    ratings: 4.7,
    numReviews: 31,
    totalSold: 95,
  },
  {
    _id: "mock-3",
    name: "Air Velocity 270",
    brand: "Nike",
    category: "Sneakers",
    gender: "Men",
    occasion: ["Streetwear", "Party", "Casual"],
    price: 8999,
    discountPrice: 7499,
    description: "Sculpted heel cushioning meets breathable engineered knit for bold street presence.",
    images: [{ url: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m3-8", size: "8", color: "Black", stock: 6 },
      { _id: "m3-9", size: "9", color: "White", stock: 8 },
      { _id: "m3-10", size: "10", color: "Blue", stock: 4 },
    ],
    tags: ["air", "streetwear"],
    featured: true,
    ratings: 4.9,
    numReviews: 64,
    totalSold: 184,
  },
  {
    _id: "mock-4",
    name: "RS-X Future Mono",
    brand: "Puma",
    category: "Sneakers",
    gender: "Women",
    occasion: ["Streetwear", "Casual", "Party"],
    price: 6999,
    discountPrice: 5499,
    description: "Chunky retro-futuristic silhouette with layered suede and mesh overlays.",
    images: [{ url: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m4-6", size: "6", color: "White", stock: 8 },
      { _id: "m4-7", size: "7", color: "Orange", stock: 6 },
      { _id: "m4-8", size: "8", color: "Grey", stock: 5 },
    ],
    tags: ["chunky", "retro"],
    featured: true,
    ratings: 4.6,
    numReviews: 28,
    totalSold: 88,
  },
  {
    _id: "mock-5",
    name: "Crafted Oxford Derby",
    brand: "Clarks",
    category: "Formal",
    gender: "Men",
    occasion: ["Formal", "Party"],
    price: 5499,
    discountPrice: 4699,
    description: "Full-grain leather formal derby with cushioned OrthoLite footbed for all-day boardroom wear.",
    images: [{ url: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m5-7", size: "7", color: "Brown", stock: 7 },
      { _id: "m5-8", size: "8", color: "Black", stock: 9 },
      { _id: "m5-9", size: "9", color: "Tan", stock: 6 },
      { _id: "m5-10", size: "10", color: "Brown", stock: 5 },
    ],
    tags: ["formal", "leather"],
    featured: false,
    ratings: 4.8,
    numReviews: 39,
    totalSold: 110,
  },
  {
    _id: "mock-6",
    name: "Go Walk Max Cushion",
    brand: "Skechers",
    category: "Casual",
    gender: "Women",
    occasion: ["Everyday", "Casual"],
    price: 3999,
    discountPrice: 3299,
    description: "Featherlight slip-on walking shoe with responsive high-rebound pillars.",
    images: [{ url: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m6-6", size: "6", color: "Grey", stock: 10 },
      { _id: "m6-7", size: "7", color: "Blue", stock: 8 },
      { _id: "m6-8", size: "8", color: "Black", stock: 6 },
    ],
    tags: ["walking", "slip-on"],
    featured: false,
    ratings: 4.7,
    numReviews: 53,
    totalSold: 162,
  },
  {
    _id: "mock-7",
    name: "Classic All-Terrain Clog",
    brand: "Crocs",
    category: "Sandals",
    gender: "Kids",
    occasion: ["Casual", "Everyday", "Sports"],
    price: 1899,
    discountPrice: 1499,
    description: "Water-friendly, easy-clean clogs with pivoting heel straps for active kids.",
    images: [{ url: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m7-4", size: "6", color: "Blue", stock: 12 },
      { _id: "m7-5", size: "7", color: "Orange", stock: 9 },
      { _id: "m7-6", size: "8", color: "Black", stock: 11 },
    ],
    tags: ["kids", "clog"],
    featured: false,
    ratings: 4.9,
    numReviews: 47,
    totalSold: 210,
  },
  {
    _id: "mock-8",
    name: "Ultraboost Street Knit",
    brand: "Adidas",
    category: "Running",
    gender: "Men",
    occasion: ["Sports", "Everyday"],
    price: 8499,
    discountPrice: null,
    description: "Adaptive Primeknit upper paired with high-energy return midsole for effortless stride.",
    images: [{ url: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m8-8", size: "8", color: "White", stock: 5 },
      { _id: "m8-9", size: "9", color: "Black", stock: 7 },
      { _id: "m8-10", size: "10", color: "Grey", stock: 6 },
    ],
    tags: ["running", "knit"],
    featured: true,
    ratings: 4.9,
    numReviews: 71,
    totalSold: 145,
  },
  {
    _id: "mock-9",
    name: "574 Heritage Suede",
    brand: "New Balance",
    category: "Casual",
    gender: "Unisex",
    occasion: ["Casual", "Streetwear", "Everyday"],
    price: 7299,
    discountPrice: 6399,
    description: "Iconic 80s-inspired suede and mesh silhouette with ENCAP midsole support.",
    images: [{ url: "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m9-7", size: "7", color: "Grey", stock: 8 },
      { _id: "m9-8", size: "8", color: "Blue", stock: 6 },
      { _id: "m9-9", size: "9", color: "Tan", stock: 7 },
    ],
    tags: ["retro", "suede"],
    featured: false,
    ratings: 4.8,
    numReviews: 34,
    totalSold: 98,
  },
  {
    _id: "mock-10",
    name: "Afterimage Chelsea Boot",
    brand: "SoleSphere",
    category: "Boots",
    gender: "Men",
    occasion: ["Party", "Formal", "Streetwear"],
    price: 9499,
    discountPrice: 7999,
    description: "Street-ready ankle boot with elastic gussets, lugged sole, and supple matte finish.",
    images: [{ url: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m10-8", size: "8", color: "Black", stock: 5 },
      { _id: "m10-9", size: "9", color: "Brown", stock: 6 },
      { _id: "m10-10", size: "10", color: "Tan", stock: 4 },
    ],
    tags: ["boot", "chelsea"],
    featured: true,
    ratings: 4.7,
    numReviews: 19,
    totalSold: 64,
  },
  {
    _id: "mock-11",
    name: "Studio Block Heel Sandal",
    brand: "Clarks",
    category: "Sandals",
    gender: "Women",
    occasion: ["Party", "Formal"],
    price: 3499,
    discountPrice: 2799,
    description: "Minimalist strappy block sandal with cushioned insole for effortless evening comfort.",
    images: [{ url: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m11-6", size: "6", color: "Tan", stock: 8 },
      { _id: "m11-7", size: "7", color: "Black", stock: 7 },
      { _id: "m11-8", size: "8", color: "Brown", stock: 5 },
    ],
    tags: ["sandal", "party"],
    featured: false,
    ratings: 4.6,
    numReviews: 22,
    totalSold: 76,
  },
  {
    _id: "mock-12",
    name: "Junior Court Sprint",
    brand: "Puma",
    category: "Sports",
    gender: "Kids",
    occasion: ["Sports", "Casual"],
    price: 2499,
    discountPrice: 1999,
    description: "Durable non-marking rubber outsole and easy velcro-lace closure for everyday play.",
    images: [{ url: "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=900&q=85" }],
    variants: [
      { _id: "m12-6", size: "6", color: "White", stock: 9 },
      { _id: "m12-7", size: "7", color: "Red", stock: 7 },
      { _id: "m12-8", size: "8", color: "Blue", stock: 8 },
    ],
    tags: ["kids", "sports"],
    featured: false,
    ratings: 4.7,
    numReviews: 18,
    totalSold: 83,
  },
];

export function filterMockProducts(products, query) {
  const {
    search = "",
    category = "",
    brand = "",
    gender = "",
    occasion = "",
    color = "",
    size = "",
    onSale = "",
    featured = "",
    minPrice = "",
    maxPrice = "",
    sort = "newest",
  } = query;

  let list = [...products];

  if (search.trim()) {
    const term = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        (p.description || "").toLowerCase().includes(term)
    );
  }

  if (category) {
    const cats = category.split(",").map((c) => c.trim().toLowerCase()).filter(Boolean);
    list = list.filter((p) => cats.includes((p.category || "").toLowerCase()));
  }

  if (brand) {
    const brands = brand.split(",").map((b) => b.trim().toLowerCase()).filter(Boolean);
    list = list.filter((p) => brands.includes((p.brand || "").toLowerCase()));
  }

  if (gender) {
    const genders = gender.split(",").map((g) => g.trim().toLowerCase()).filter(Boolean);
    list = list.filter((p) => {
      const pg = (p.gender || "Unisex").toLowerCase();
      if (genders.some((g) => ["men", "women", "kids"].includes(g))) {
        return genders.includes(pg) || pg === "unisex";
      }
      return genders.includes(pg);
    });
  }

  if (occasion) {
    const occs = occasion.split(",").map((o) => o.trim().toLowerCase()).filter(Boolean);
    list = list.filter((p) =>
      (p.occasion || []).some((o) => occs.includes(o.toLowerCase()))
    );
  }

  if (color) {
    const cols = color.split(",").map((c) => c.trim().toLowerCase()).filter(Boolean);
    list = list.filter((p) =>
      (p.variants || []).some((v) =>
        cols.some((c) => (v.color || "").toLowerCase().includes(c))
      )
    );
  }

  if (size) {
    const sizes = size.split(",").map((s) => s.trim()).filter(Boolean);
    list = list.filter((p) =>
      (p.variants || []).some((v) => sizes.includes(String(v.size)) && v.stock > 0)
    );
  }

  if (onSale === "true") {
    list = list.filter((p) => p.discountPrice && p.discountPrice < p.price);
  }

  if (featured === "true") {
    list = list.filter((p) => p.featured);
  }

  if (minPrice !== "") {
    const min = Number(minPrice);
    if (Number.isFinite(min)) {
      list = list.filter((p) => (p.discountPrice ?? p.price) >= min);
    }
  }

  if (maxPrice !== "") {
    const max = Number(maxPrice);
    if (Number.isFinite(max)) {
      list = list.filter((p) => (p.discountPrice ?? p.price) <= max);
    }
  }

  if (sort === "price_low") {
    list.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
  } else if (sort === "price_high") {
    list.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
  } else if (sort === "popular") {
    list.sort((a, b) => (b.totalSold || 0) - (a.totalSold || 0));
  } else if (sort === "rating") {
    list.sort((a, b) => (b.ratings || 0) - (a.ratings || 0));
  }

  return list;
}
