const Banner = require("../models/Banner");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { fileUrl } = require("../utils/files");

function bannerData(req) {
  const data = { ...req.body };
  if (data.isActive !== undefined) data.isActive = data.isActive === true || data.isActive === "true";
  if (req.file) data.images = [fileUrl("banners", req.file)];
  return data;
}

exports.listBanners = asyncHandler(async (req, res) => {
  const filter = req.user?.role === "admin" ? {} : { isActive: { $ne: false } };
  sendSuccess(res, await Banner.find(filter).sort({ createdAt: -1 }));
});

exports.getBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) return res.status(404).json({ status: "fail", message: "Banner not found" });
  sendSuccess(res, banner);
});

exports.createBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.create(bannerData(req));
  sendSuccess(res, banner, 201);
});

exports.updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, bannerData(req), { new: true, runValidators: true });
  if (!banner) return res.status(404).json({ status: "fail", message: "Banner not found" });
  sendSuccess(res, banner);
});

exports.deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) return res.status(404).json({ status: "fail", message: "Banner not found" });
  res.status(204).send();
});

exports.uploadBannerImage = exports.updateBanner;
