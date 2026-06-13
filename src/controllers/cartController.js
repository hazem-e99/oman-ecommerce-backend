const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

async function populateCart(cart) {
  if (!cart) return cart;
  return Cart.findById(cart._id)
    .populate({ path: "cartItems.product", populate: ["category", "brand"] })
    .populate({ path: "cartItems.gift", populate: ["category", "brand"] });
}

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId });
  return cart;
}

exports.getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  sendSuccess(res, await populateCart(cart));
});

exports.addToCart = asyncHandler(async (req, res) => {
  const isGift = Boolean(req.body.giftId);
  const itemId = req.body.productId || req.body.giftId;
  if (!itemId) return res.status(400).json({ status: "fail", message: "productId or giftId is required" });

  const product = await Product.findOne({ _id: itemId, isGift });
  if (!product) return res.status(404).json({ status: "fail", message: isGift ? "Gift not found" : "Product not found" });

  const cart = await getOrCreateCart(req.user._id);
  const item = cart.cartItems.find((line) =>
    isGift ? line.gift === itemId : line.product === itemId
  );
  const price = product.priceAfterDiscount || product.price || 0;
  if (item) {
    item.count += 1;
    item.quantity = item.count;
  } else {
    cart.cartItems.push(isGift ? { gift: itemId, count: 1, quantity: 1, price } : { product: itemId, count: 1, quantity: 1, price });
  }
  cart.totalPriceAfterDiscount = undefined;
  cart.appliedCoupon = undefined;
  await cart.recalculate().save();
  sendSuccess(res, await populateCart(cart), 201);
});

exports.updateCartItem = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity ?? req.body.count);
  if (!Number.isFinite(quantity) || quantity < 1) {
    return res.status(400).json({ status: "fail", message: "Quantity must be at least 1" });
  }
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.cartItems.id(req.params.itemId);
  if (!item) return res.status(404).json({ status: "fail", message: "Cart item not found" });
  item.count = quantity;
  item.quantity = quantity;
  cart.totalPriceAfterDiscount = undefined;
  cart.appliedCoupon = undefined;
  await cart.recalculate().save();
  sendSuccess(res, await populateCart(cart));
});

exports.removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.cartItems.id(req.params.itemId);
  if (!item) return res.status(404).json({ status: "fail", message: "Cart item not found" });
  item.deleteOne();
  cart.totalPriceAfterDiscount = undefined;
  cart.appliedCoupon = undefined;
  await cart.recalculate().save();
  sendSuccess(res, await populateCart(cart));
});

exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.cartItems = [];
  cart.totalCartPrice = 0;
  cart.totalPriceAfterDiscount = undefined;
  cart.appliedCoupon = undefined;
  await cart.save();
  sendSuccess(res, cart);
});

exports.applyCoupon = asyncHandler(async (req, res) => {
  const code = String(req.body.coupon || req.body.name || "").trim().toUpperCase();
  if (!code) return res.status(400).json({ status: "fail", message: "Coupon code is required" });

  const coupon = await Coupon.findOne({ name: code });
  if (!coupon) return res.status(404).json({ status: "fail", message: "Coupon not found or invalid" });
  if (coupon.expire && coupon.expire < new Date()) {
    return res.status(400).json({ status: "fail", message: "Coupon expired" });
  }

  const cart = await getOrCreateCart(req.user._id);
  cart.recalculate();
  cart.totalPriceAfterDiscount = Number((cart.totalCartPrice * (1 - coupon.discount / 100)).toFixed(3));
  cart.appliedCoupon = coupon.name;
  await cart.save();
  sendSuccess(res, await populateCart(cart));
});
