const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

async function getOrCreateWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  return wishlist;
}

async function populatedProducts(wishlist) {
  const doc = await Wishlist.findById(wishlist._id).populate({ path: "products", populate: ["category", "brand"] });
  return doc?.products || [];
}

exports.getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  sendSuccess(res, await populatedProducts(wishlist));
});

exports.addToWishlist = asyncHandler(async (req, res) => {
  const productId = req.body.productId;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ status: "fail", message: "Product not found" });
  const wishlist = await getOrCreateWishlist(req.user._id);
  if (!wishlist.products.includes(productId)) wishlist.products.push(productId);
  await wishlist.save();
  sendSuccess(res, await populatedProducts(wishlist), 201);
});

exports.removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.products = wishlist.products.filter((id) => id !== req.params.productId);
  await wishlist.save();
  sendSuccess(res, await populatedProducts(wishlist));
});
