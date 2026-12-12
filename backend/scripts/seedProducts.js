require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../src/models/Product");
const User = require("../src/models/User");

// Idempotently inserts this catalog by name + brand. It never removes or overwrites products.
const catalog = [
  ["After Hours Runner", "SoleSphere", "Running", "Men", ["Sports", "Everyday"], 6499, 5799, "Built for long city miles with a responsive cushioned sole and breathable mesh upper.", ["running", "daily"], "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85", ["Red", "Black", "Orange"]],
  ["Concrete Low", "SoleSphere", "Sneakers", "Unisex", ["Streetwear", "Casual"], 5999, null, "A clean low profile sneaker with a durable cupsole and easy everyday comfort.", ["streetwear", "low-top"], "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85", ["White", "Tan", "Grey"]],
  ["Air Velocity 270", "Nike", "Sneakers", "Men", ["Streetwear", "Party", "Casual"], 8999, 7499, "Sculpted heel cushioning meets breathable engineered knit for bold street presence.", ["air", "streetwear"], "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=85", ["Black", "White", "Blue"]],
  ["RS-X Future Mono", "Puma", "Sneakers", "Women", ["Streetwear", "Casual", "Party"], 6999, 5499, "Chunky retro-futuristic silhouette with layered suede and mesh overlays.", ["chunky", "retro"], "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85", ["White", "Orange", "Grey"]],
  ["Crafted Oxford Derby", "Clarks", "Formal", "Men", ["Formal", "Party"], 5499, 4699, "Full-grain leather formal derby with cushioned OrthoLite footbed for all-day boardroom wear.", ["formal", "leather"], "https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=900&q=85", ["Brown", "Black", "Tan"]],
  ["Go Walk Max Cushion", "Skechers", "Casual", "Women", ["Everyday", "Casual"], 3999, 3299, "Featherlight slip-on walking shoe with responsive high-rebound pillars.", ["walking", "slip-on"], "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=900&q=85", ["Grey", "Blue", "Black"]],
  ["Classic All-Terrain Clog", "Crocs", "Sandals", "Kids", ["Casual", "Everyday", "Sports"], 1899, 1499, "Water-friendly, easy-clean clogs with pivoting heel straps for active kids.", ["kids", "clog"], "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=85", ["Blue", "Orange", "Black"]],
  ["Ultraboost Street Knit", "Adidas", "Running", "Men", ["Sports", "Everyday"], 8499, null, "Adaptive Primeknit upper paired with high-energy return midsole for effortless stride.", ["running", "knit"], "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=85", ["White", "Black", "Grey"]],
  ["574 Heritage Suede", "New Balance", "Casual", "Unisex", ["Casual", "Streetwear", "Everyday"], 7299, 6399, "Iconic 80s-inspired suede and mesh silhouette with ENCAP midsole support.", ["retro", "suede"], "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=900&q=85", ["Grey", "Blue", "Tan"]],
  ["Afterimage Chelsea Boot", "SoleSphere", "Boots", "Men", ["Party", "Formal", "Streetwear"], 9499, 7999, "Street-ready ankle boot with elastic gussets, lugged sole, and supple matte finish.", ["boot", "chelsea"], "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=900&q=85", ["Black", "Brown", "Tan"]],
  ["Studio Block Heel Sandal", "Clarks", "Sandals", "Women", ["Party", "Formal"], 3499, 2799, "Minimalist strappy block sandal with cushioned insole for effortless evening comfort.", ["sandal", "party"], "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85", ["Tan", "Black", "Brown"]],
  ["Junior Court Sprint", "Puma", "Sports", "Kids", ["Sports", "Casual"], 2499, 1999, "Durable non-marking rubber outsole and easy velcro-lace closure for everyday play.", ["kids", "sports"], "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=900&q=85", ["White", "Red", "Blue"]],
];

async function main() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required in backend/.env");
  await mongoose.connect(process.env.MONGO_URI);
  let creator = await User.findOne({ role: "admin", isActive: true }).sort({ createdAt: 1 });
  if (!creator) creator = await User.findOne({ isActive: true }).sort({ createdAt: 1 });
  if (!creator) throw new Error("Create an admin or customer account before seeding products; createdBy is required by the Product model.");

  let inserted = 0;
  for (const [name, brand, category, gender, occasion, price, discountPrice, description, tags, imageUrl, colors] of catalog) {
    const exists = await Product.exists({ name, brand });
    if (exists) continue;
    const variants = [6, 7, 8, 9, 10].map((size, idx) => ({
      size: String(size),
      color: colors[idx % colors.length],
      stock: 8,
      sku: `SS-${name.replace(/[^A-Z0-9]/gi, "-").toUpperCase()}-${size}`,
    }));
    await Product.create({
      name, description, brand, category, gender, occasion, price,
      discountPrice: discountPrice ?? null,
      images: [{ url: imageUrl || `${process.env.SEED_PRODUCT_IMAGE_URL || "http://localhost:5173/product-placeholder.svg"}`, publicId: `seed-local-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` }],
      variants, tags, featured: inserted < 4, isActive: true, createdBy: creator._id,
    });
    inserted += 1;
  }
  console.log(`Seed complete: inserted ${inserted} new products; existing catalog entries were left unchanged.`);
  await mongoose.disconnect();
}

main().catch(async error => { console.error("Product seed failed:", error.message); await mongoose.disconnect().catch(() => {}); process.exitCode = 1; });
