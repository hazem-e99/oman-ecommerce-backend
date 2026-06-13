const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

async function populateOrder(query) {
  return query
    .populate("user")
    .populate({ path: "cartItems.product", populate: ["category", "brand"] })
    .populate({ path: "cartItems.gift", populate: ["category", "brand"] })
    .populate({ path: "items.product", populate: ["category", "brand"] });
}

function orderItemsFromCart(cart) {
  return cart.cartItems.map((item) => ({
    product: item.product,
    gift: item.gift,
    count: item.count,
    quantity: item.count,
    price: item.price,
  }));
}

async function createOrderFromCart(req, paymentMethod, paid) {
  const cart = await Cart.findOne({ _id: req.params.cartId, user: req.user._id });
  if (!cart || cart.cartItems.length === 0) {
    const error = new Error("Cart not found or empty");
    error.statusCode = 404;
    throw error;
  }

  const items = orderItemsFromCart(cart);
  const order = await Order.create({
    user: req.user._id,
    cartItems: items,
    items,
    shippingAddress: req.body.shippingAddress || {},
    paymentMethod,
    paymentMethodType: paymentMethod,
    paymentStatus: paid ? "paid" : "pending",
    isPaid: paid,
    paidAt: paid ? new Date() : undefined,
    orderStatus: "pending",
    totalOrderPrice: cart.totalPriceAfterDiscount ?? cart.totalCartPrice,
  });

  for (const item of cart.cartItems) {
    const productId = item.product || item.gift;
    if (productId) {
      await Product.findByIdAndUpdate(productId, { $inc: { quantity: -item.count, sold: item.count } });
    }
  }

  cart.cartItems = [];
  cart.totalCartPrice = 0;
  cart.totalPriceAfterDiscount = undefined;
  cart.appliedCoupon = undefined;
  await cart.save();

  return populateOrder(Order.findById(order._id));
}

exports.createCashOrder = asyncHandler(async (req, res) => {
  sendSuccess(res, await createOrderFromCart(req, "cash", false), 201);
});

exports.createVisaOrder = asyncHandler(async (req, res) => {
  sendSuccess(res, await createOrderFromCart(req, "card", true), 201);
});

exports.getAllOrders = asyncHandler(async (_req, res) => {
  sendSuccess(res, await populateOrder(Order.find().sort({ createdAt: -1 })));
});

exports.getOrder = asyncHandler(async (req, res) => {
  const order = await populateOrder(Order.findById(req.params.id));
  if (!order) return res.status(404).json({ status: "fail", message: "Order not found" });
  sendSuccess(res, order);
});

exports.getUserOrders = asyncHandler(async (req, res) => {
  const userId = req.params.userId === "me" ? req.user._id : req.params.userId;
  if (req.user.role !== "admin" && userId !== req.user._id) {
    return res.status(403).json({ status: "fail", message: "Cannot read another user's orders" });
  }
  sendSuccess(res, await populateOrder(Order.find({ user: userId }).sort({ createdAt: -1 })));
});

exports.updateOrder = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.orderStatus === "delivered") {
    updates.isDelivered = true;
    updates.deliveredAt = new Date();
  }
  const order = await populateOrder(Order.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }));
  if (!order) return res.status(404).json({ status: "fail", message: "Order not found" });
  sendSuccess(res, order);
});
