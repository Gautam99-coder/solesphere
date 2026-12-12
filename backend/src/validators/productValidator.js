
const { z } = require("zod");

const categories = [
  "Sneakers",
  "Running",
  "Casual",
  "Formal",
  "Sports",
  "Sandals",
  "Boots",
];

const productSchema = z.object({
  name: z.string().trim().min(3).max(120),

  description: z.string().trim().min(10).max(2000),

  brand: z.string().trim().min(2).max(60),

  category: z.enum(categories),

  gender: z.enum(["Men", "Women", "Kids", "Unisex"]).default("Unisex"),

  occasion: z.array(z.string()).default(["Casual"]),

  price: z.coerce.number().positive(),

  discountPrice: z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined
        ? null
        : Number(value),
    z.number().positive().nullable()
  ),

  variants: z.array(
    z.object({
      size: z.string().min(1),
      color: z.string().min(1),
      stock: z.coerce.number().int().min(0),
      sku: z.string().optional(),
    })
  ).min(1),

  tags: z.array(z.string()).default([]),

  featured: z.coerce.boolean().default(false),

  cashOnDeliveryAvailable: z.coerce.boolean().default(true),
}).refine(
  (data) =>
    data.discountPrice === null ||
    data.discountPrice < data.price,
  {
    message: "Discount price must be less than regular price",
    path: ["discountPrice"],
  }
);

module.exports = productSchema;
