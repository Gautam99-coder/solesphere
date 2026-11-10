const mongoose = require("mongoose");
const Promotion = require("../models/Promotion");

const normalizePromotion = (body) => {
  const title = String(body.title || "").trim();
  const message = String(body.message || "").trim();
  const startsAt = new Date(body.startsAt);
  const endsAt = new Date(body.endsAt);
  const discountAmount = Number(body.discountAmount || 0);
  const minimumSubtotal = Number(body.minimumSubtotal || 0);
  const minimumItems = Number(body.minimumItems || 0);
  const ctaUrl = String(body.ctaUrl || "/shop").trim();
  const imageUrl = String(body.imageUrl || "").trim();
  let validUrl = ctaUrl.startsWith("/") && !ctaUrl.startsWith("//");
  if (!validUrl) { try { validUrl = new URL(ctaUrl).protocol === "https:"; } catch { validUrl = false; } }
  let validImage = !imageUrl;
  if (imageUrl) { try { validImage = ["http:", "https:"].includes(new URL(imageUrl).protocol); } catch { validImage = false; } }
  if (title.length < 3 || title.length > 80 || message.length < 3 || message.length > 240) return { error: "Title and message must contain valid text." };
  if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || endsAt <= startsAt) return { error: "Choose a valid campaign start and end time." };
  if (![discountAmount, minimumSubtotal, minimumItems].every(Number.isFinite) || discountAmount < 0 || discountAmount > 50000 || minimumSubtotal < 0 || minimumItems < 0 || minimumItems > 100) return { error: "Offer amounts and eligibility rules are invalid." };
  if (!validUrl || !validImage) return { error: "Use a safe relative or HTTPS link and a valid image URL." };
  return { value: { title, message, imageUrl, ctaLabel: String(body.ctaLabel || "Explore the offer").trim().slice(0, 32), ctaUrl, startsAt, endsAt, discountAmount, minimumSubtotal, minimumItems, isActive: body.isActive !== false } };
};

const getActivePromotions = async (req, res, next) => {
  try {
    const now = new Date();
    const promotions = await Promotion.find({ isActive: true, startsAt: { $lte: now }, endsAt: { $gt: now } }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, promotions });
  } catch (error) { next(error); }
};
const getAdminPromotions = async (req, res, next) => {
  try { res.json({ success: true, promotions: await Promotion.find().sort({ createdAt: -1 }).lean() }); }
  catch (error) { next(error); }
};
const createPromotion = async (req, res, next) => {
  try {
    const parsed = normalizePromotion(req.body);
    if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
    const promotion = await Promotion.create(parsed.value);
    res.status(201).json({ success: true, promotion });
  } catch (error) { next(error); }
};
const updatePromotion = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid campaign ID." });
    const parsed = normalizePromotion(req.body);
    if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
    const promotion = await Promotion.findByIdAndUpdate(req.params.id, parsed.value, { new: true, runValidators: true });
    if (!promotion) return res.status(404).json({ success: false, message: "Campaign not found." });
    res.json({ success: true, promotion });
  } catch (error) { next(error); }
};
const deletePromotion = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid campaign ID." });
    const promotion = await Promotion.findByIdAndDelete(req.params.id);
    if (!promotion) return res.status(404).json({ success: false, message: "Campaign not found." });
    res.json({ success: true, message: "Campaign removed." });
  } catch (error) { next(error); }
};
module.exports = { getActivePromotions, getAdminPromotions, createPromotion, updatePromotion, deletePromotion };
