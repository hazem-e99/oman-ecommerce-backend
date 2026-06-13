const mongoose = require("mongoose");
const { id } = require("../utils/ids");

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: String, ref: "Product" },
    gift: { type: String, ref: "Product" },
    count: { type: Number, default: 1 },
    quantity: { type: Number, default: 1 },
    price: { type: Number, default: 0 },
    name: String,
  },
  { _id: true }
);

const orderSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("order") },
    user: { type: String, ref: "User", required: true },
    cartItems: { type: [orderItemSchema], default: [] },
    items: { type: [orderItemSchema], default: [] },
    shippingAddress: {
      details: String,
      phone: String,
      city: String,
      postalCode: String,
      name: String,
    },
    paymentMethod: { type: String, default: "cash" },
    paymentMethodType: { type: String, default: "cash" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    orderStatus: { type: String, default: "pending" },
    isDelivered: { type: Boolean, default: false },
    deliveredAt: Date,
    deliveryMethod: String,
    totalOrderPrice: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("Order", orderSchema);
