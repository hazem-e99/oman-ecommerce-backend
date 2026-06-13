const mongoose = require("mongoose");
const { id } = require("../utils/ids");

const bannerSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("banner") },
    name: { type: String, required: true, trim: true },
    images: { type: [String], default: [] },
    link: { type: String, default: "/products" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("Banner", bannerSchema);
