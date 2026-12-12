
const mongoose = require("mongoose");
const Product = require("../models/Product");
const cloudinary = require("../config/cloudinary");
const productSchema = require("../validators/productValidator");

// Convert multipart form fields into correct data types
const normalizePayload = (body) => {
  const data = { ...body };

  if (typeof data.variants === "string") {
    data.variants = JSON.parse(data.variants);
  }

  if (typeof data.tags === "string") {
    data.tags = JSON.parse(data.tags);
  }

  if (typeof data.occasion === "string") {
    data.occasion = JSON.parse(data.occasion);
  }

  if (typeof data.featured === "string") {
    data.featured = data.featured === "true";
  }

  if (typeof data.cashOnDeliveryAvailable === "string") {
    data.cashOnDeliveryAvailable = data.cashOnDeliveryAvailable === "true";
  }

  if (data.discountPrice === "") {
    data.discountPrice = null;
  }

  return data;
};

// Validate product data
const validateProduct = (body) => {
  try {
    const payload = normalizePayload(body);
    return productSchema.safeParse(payload);
  } catch (error) {
    return {
      success: false,
      error: {
        issues: [
          {
            path: ["body"],
            message: "Invalid JSON in variants or tags",
          },
        ],
      },
    };
  }
};

// CREATE PRODUCT
const createProduct = async (req, res) => {
  const result = validateProduct(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      errors: result.error.issues,
    });
  }

  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      message: "At least one product image is required",
    });
  }

  const images = req.files.map((file) => ({
    url: file.path,
    publicId: file.filename,
  }));

  const product = await Product.create({
    ...result.data,
    images,
    createdBy: req.user._id,
  });

  return res.status(201).json({
    success: true,
    message: "Product created successfully",
    product,
  });
};

// GET ALL PRODUCTS
const getProducts = async (req, res) => {
  const {
    search,
    category,
    brand,
    gender,
    occasion,
    color,
    size,
    onSale,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 12,
    featured,
  } = req.query;

  const filter = { isActive: true };

  if (category) {
    const cats = String(category).split(",").map((c) => c.trim()).filter(Boolean);
    filter.category = cats.length > 1 ? { $in: cats } : cats[0];
  }

  if (brand) {
    const brands = String(brand).split(",").map((b) => b.trim()).filter(Boolean);
    if (brands.length > 1) {
      filter.brand = {
        $in: brands.map((b) => new RegExp(`^${b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")),
      };
    } else if (brands.length === 1) {
      filter.brand = new RegExp(
        `^${brands[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        "i"
      );
    }
  }

  if (gender) {
    const genders = String(gender).split(",").map((g) => g.trim()).filter(Boolean);
    if (genders.length === 1 && ["Men", "Women", "Kids"].includes(genders[0])) {
      filter.gender = { $in: [genders[0], "Unisex"] };
    } else if (genders.length > 0) {
      filter.gender = { $in: genders };
    }
  }

  if (occasion) {
    const occasions = String(occasion).split(",").map((o) => o.trim()).filter(Boolean);
    if (occasions.length > 0) {
      filter.occasion = {
        $in: occasions.map((o) => new RegExp(`^${o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")),
      };
    }
  }

  if (color) {
    const colors = String(color).split(",").map((c) => c.trim()).filter(Boolean);
    if (colors.length > 0) {
      filter["variants.color"] = {
        $in: colors.map((c) => new RegExp(c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")),
      };
    }
  }

  if (size) {
    const sizes = String(size).split(",").map((s) => s.trim()).filter(Boolean);
    if (sizes.length > 0) {
      filter.variants = { $elemMatch: { size: { $in: sizes }, stock: { $gt: 0 } } };
    }
  }

  if (onSale === "true") {
    filter.discountPrice = { $ne: null, $gt: 0 };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};

    if (minPrice !== undefined) {
      filter.price.$gte = Number(minPrice);
    }

    if (maxPrice !== undefined) {
      filter.price.$lte = Number(maxPrice);
    }

    if (
      !Number.isFinite(Number(minPrice ?? 0)) ||
      !Number.isFinite(Number(maxPrice ?? 0)) ||
      (minPrice !== undefined && Number(minPrice) < 0) ||
      (maxPrice !== undefined && Number(maxPrice) < 0) ||
      (minPrice !== undefined && maxPrice !== undefined &&
        Number(minPrice) > Number(maxPrice))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price range",
      });
    }
  }

  if (featured === "true") filter.featured = true;

  if (search && search.trim()) {
    filter.$text = { $search: search.trim() };
  }

  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
  const pageSize = Math.min(
    50,
    Math.max(1, Number.parseInt(limit, 10) || 12)
  );

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    price_low: { price: 1 },
    price_high: { price: -1 },
    rating: { ratings: -1 },
    popular: { totalSold: -1 },
  };

  if (!sortOptions[sort]) {
    return res.status(400).json({
      success: false,
      message: "Invalid sorting option",
    });
  }

  const sortBy = search
    ? { score: { $meta: "textScore" } }
    : sortOptions[sort];

  const [products, totalProducts] = await Promise.all([
    Product.find(filter)
      .sort(sortBy)
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .select("-__v")
      .lean(),

    Product.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    products,
    pagination: {
      currentPage: pageNumber,
      totalPages: Math.ceil(totalProducts / pageSize),
      totalProducts,
      hasNextPage: pageNumber * pageSize < totalProducts,
      hasPrevPage: pageNumber > 1,
    },
  });
};

// GET SINGLE PRODUCT
const getProductById = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }

  const product = await Product.findOne({
    _id: req.params.id,
    isActive: true,
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  return res.json({
    success: true,
    product,
  });
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }

  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  const result = validateProduct(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      errors: result.error.issues,
    });
  }

  const newImages = (req.files || []).map((file) => ({
    url: file.path,
    publicId: file.filename,
  }));

  product.set(result.data);

  if (newImages.length) {
    product.images.push(...newImages);
  }

  await product.save();

  return res.json({
    success: true,
    message: "Product updated successfully",
    product,
  });
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }

  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  // Remove product images from Cloudinary
  const deletionResults = await Promise.allSettled(
    product.images.map((image) =>
      cloudinary.uploader.destroy(image.publicId)
    )
  );

  const failedDeletions = deletionResults.filter(
    (result) => result.status === "rejected"
  );

  // Keep the product inactive if Cloudinary cleanup failed
  if (failedDeletions.length > 0) {
    product.isActive = false;
    await product.save();

    return res.status(502).json({
      success: false,
      message: "Product deactivated, but some images could not be deleted",
    });
  }

  await product.deleteOne();

  return res.json({
    success: true,
    message: "Product deleted successfully",
  });
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
