const mongoose = require("mongoose");
const { id } = require("../utils/ids");

const cartItemSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("cart_item") },
    product: { type: String, ref: "Product" },
    gift: { type: String, ref: "Product" },
    count: { type: Number, default: 1, min: 1 },
    quantity: { type: Number, default: 1, min: 1 },
    price: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const cartSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("cart") },
    user: { type: String, ref: "User", required: true, unique: true },
    cartItems: { type: [cartItemSchema], default: [] },
    totalCartPrice: { type: Number, default: 0 },
    totalPriceAfterDiscount: Number,
    appliedCoupon: String,
  },
  { timestamps: true, versionKey: false }
);

cartSchema.methods.recalculate = function recalculate() {
  this.cartItems.forEach((item) => {
    item.quantity = item.count;
  });
  this.totalCartPrice = this.cartItems.reduce((sum, item) => sum + item.price * item.count, 0);
  return this;
};

module.exports = mongoose.model("Cart", cartSchema);
