const mongoose = require("mongoose");
const { id } = require("../utils/ids");

const wishlistSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("wishlist") },
    user: { type: String, ref: "User", required: true, unique: true },
    products: [{ type: String, ref: "Product" }],
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("Wishlist", wishlistSchema);
