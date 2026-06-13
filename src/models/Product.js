const mongoose = require("mongoose");
const { id } = require("../utils/ids");

const productSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("product") },
    title: { type: String, required: true, trim: true },
    name: String,
    titleEn: String,
    description: { type: String, required: true },
    descriptionEn: String,
    price: { type: Number, required: true, min: 0 },
    oldPrice: Number,
    priceAfterDiscount: Number,
    discount: Number,
    savedAmount: Number,
    couponCode: String,
    category: { type: String, ref: "Category", default: "" },
    brand: { type: String, ref: "Brand", default: "" },
    subcategory: { type: String, ref: "Subcategory", default: "" },
    subCategories: [{ type: String, ref: "Subcategory" }],
    imageCover: { type: String, default: "" },
    image: String,
    images: { type: [String], default: [] },
    stock: Number,
    quantity: { type: Number, default: 0, min: 0 },
    sizes: [String],
    gender: String,
    ratingsAverage: { type: Number, default: 0 },
    ratingsQuantity: { type: Number, default: 0 },
    reviewsCount: { type: Number, default: 0 },
    sold: { type: Number, default: 0 },
    bestSeller: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isRecommended: { type: Boolean, default: false },
    isGift: { type: Boolean, default: false },
    isLocal: Boolean,
    patternType: String,
  },
  { timestamps: true, versionKey: false }
);

productSchema.pre("save", function normalizeProduct(next) {
  if (!this.name) this.name = this.title;
  if (!this.image && this.imageCover) this.image = this.imageCover;
  if (this.stock === undefined) this.stock = this.quantity;
  if (this.subcategory && (!this.subCategories || this.subCategories.length === 0)) {
    this.subCategories = [this.subcategory];
  }
  if ((!this.subcategory || this.subcategory === "") && this.subCategories?.[0]) {
    this.subcategory = this.subCategories[0];
  }
  // Keep bestSeller and isBestSeller in sync with each other, but leave
  // isRecommended independent so admins can control the two sections separately.
  if (this.isModified("bestSeller")) this.isBestSeller = this.bestSeller;
  if (this.isModified("isBestSeller")) this.bestSeller = this.isBestSeller;
  if (this.isGift) this.price = 0;
  next();
});

module.exports = mongoose.model("Product", productSchema);
