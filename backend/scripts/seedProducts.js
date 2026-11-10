require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../src/models/Product");
const User = require("../src/models/User");

// Idempotently inserts this catalog by name + brand. It never removes or overwrites products.
const catalog = [
  ["After Hours Runner", "Running", 6499, 5799, "Built for long city miles with a responsive cushioned sole and breathable mesh upper.", ["running", "daily"]],
  ["Concrete Low", "Sneakers", 5999, null, "A clean low profile sneaker with a durable cupsole and easy everyday comfort.", ["streetwear", "low-top"]],
  ["Night Shift High", "Sneakers", 7499, 6799, "A padded high top with considered paneling, sturdy support, and all night energy.", ["streetwear", "high-top"]],
  ["Off Grid Trainer", "Sports", 6999, null, "A stable cross trainer designed to move confidently between workouts and the weekend.", ["training", "sport"]],
  ["Sunday Service", "Casual", 4999, 4499, "Relaxed proportions and soft lining make this pair an everyday essential.", ["casual", "daily"]],
  ["Redline Sprint", "Running", 8299, null, "Lightweight construction and a grippy outsole for fast sessions on city streets.", ["running", "performance"]],
  ["Static Canvas", "Sneakers", 4299, null, "A durable canvas upper meets a cushioned footbed in a versatile skate inspired silhouette.", ["canvas", "streetwear"]],
  ["Terrain 02", "Sports", 7799, 6999, "A rugged multi surface trainer with supportive fit and dependable traction.", ["outdoor", "sport"]],
  ["Studio Slip", "Casual", 3899, null, "An easy slip on with a flexible sole, made for slow mornings and quick exits.", ["casual", "slip-on"]],
  ["Metro Court", "Sneakers", 6199, null, "Court heritage, softened for daily wear with a clean leather look and padded collar.", ["court", "streetwear"]],
  ["No Signal Runner", "Running", 7299, 6499, "A cushioned daily running silhouette with reflective details for late routes.", ["running", "reflective"]],
  ["Archive 88", "Sneakers", 8999, null, "A limited feeling retro profile with layered materials and a bold, grounded stance.", ["retro", "streetwear"]],
  ["Trackside Classic", "Casual", 5499, null, "A versatile heritage trainer with a comfortable fit and easy-to-style shape.", ["retro", "daily"]],
  ["Afterimage Boot", "Boots", 9499, 8499, "A street ready ankle boot with a robust sole and supportive padded construction.", ["boot", "limited"]],
  ["Open Late Sandal", "Sandals", 2999, null, "A contoured footbed and adjustable straps bring all day comfort to an easy sandal.", ["sandal", "casual"]],
  ["First Light Runner", "Running", 6799, null, "A breathable, cushioned runner made to make the first step feel like the best one.", ["running", "daily"]],
  ["Block Party Low", "Sneakers", 5699, 5199, "An understated low top with contrast details and a durable everyday outsole.", ["streetwear", "low-top"]],
  ["Form Study", "Formal", 7999, null, "A modern minimal dress shoe built with a flexible sole for comfortable all day wear.", ["formal", "minimal"]],
];

async function main() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required in backend/.env");
  await mongoose.connect(process.env.MONGO_URI);
  let creator = await User.findOne({ role: "admin", isActive: true }).sort({ createdAt: 1 });
  if (!creator) creator = await User.findOne({ isActive: true }).sort({ createdAt: 1 });
  if (!creator) throw new Error("Create an admin or customer account before seeding products; createdBy is required by the Product model.");

  let inserted = 0;
  for (const [name, category, price, discountPrice, description, tags] of catalog) {
    const exists = await Product.exists({ name, brand: "SoleSphere" });
    if (exists) continue;
    const variants = [7, 8, 9, 10, 11].map(size => ({ size: String(size), color: "Black / Orange", stock: 8, sku: `SS-${name.replace(/[^A-Z0-9]/gi, "-").toUpperCase()}-${size}` }));
    await Product.create({
      name, description, brand: "SoleSphere", category, price,
      discountPrice: discountPrice ?? null,
      images: [{ url: `${process.env.SEED_PRODUCT_IMAGE_URL || "http://localhost:5173/product-placeholder.svg"}`, publicId: `seed-local-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` }],
      variants, tags, featured: inserted < 4, isActive: true, createdBy: creator._id,
    });
    inserted += 1;
  }
  console.log(`Seed complete: inserted ${inserted} new products; existing catalog entries were left unchanged.`);
  await mongoose.disconnect();
}

main().catch(async error => { console.error("Product seed failed:", error.message); await mongoose.disconnect().catch(() => {}); process.exitCode = 1; });
