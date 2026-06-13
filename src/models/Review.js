const mongoose = require("mongoose");
const { id } = require("../utils/ids");

const reviewSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("review") },
    user: { type: String, ref: "User", required: true },
    product: { type: String, ref: "Product", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: "" },
    comment: String,
  },
  { timestamps: true, versionKey: false }
);

reviewSchema.index({ user: 1, product: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
