const Coupon = require("../models/Coupon");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

exports.getCoupons = asyncHandler(async (_req, res) => {
  sendSuccess(res, await Coupon.find().sort({ createdAt: -1 }));
});

exports.getCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return res.status(404).json({ status: "fail", message: "Coupon not found" });
  sendSuccess(res, coupon);
});

exports.createCoupon = asyncHandler(async (req, res) => {
  const data = { ...req.body, name: String(req.body.name || "").toUpperCase() };
  const coupon = await Coupon.create(data);
  sendSuccess(res, coupon, 201);
});

exports.updateCoupon = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (data.name) data.name = String(data.name).toUpperCase();
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!coupon) return res.status(404).json({ status: "fail", message: "Coupon not found" });
  sendSuccess(res, coupon);
});

exports.deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) return res.status(404).json({ status: "fail", message: "Coupon not found" });
  res.status(204).send();
});
