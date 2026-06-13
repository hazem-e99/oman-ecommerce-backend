const mongoose = require("mongoose");
const { id } = require("../utils/ids");

const couponSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("coupon") },
    name: { type: String, required: true, uppercase: true, trim: true, unique: true },
    expire: Date,
    discount: { type: Number, required: true, min: 0, max: 100 },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("Coupon", couponSchema);
