const mongoose = require("mongoose");

const translationSchema = new mongoose.Schema(
  { en: { type: String, default: "" }, ar: { type: String, default: "" } },
  { _id: false }
);

const linkSchema = new mongoose.Schema(
  {
    href: { type: String, default: "/" },
    labelEn: { type: String, default: "" },
    labelAr: { type: String, default: "" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const footerSchema = new mongoose.Schema(
  {
    singleton: { type: String, default: "footer", unique: true },
    phone: String,
    whatsapp: String,
    email: String,
    address: String,
    addressAr: String,
    hours: String,
    hoursAr: String,
    instagram: String,
    facebook: String,
    twitter: String,
    brand: { type: translationSchema, default: () => ({}) },
    description: { type: translationSchema, default: () => ({}) },
    quickLinks: { type: translationSchema, default: () => ({}) },
    contactInfo: { type: translationSchema, default: () => ({}) },
    home: { type: translationSchema, default: () => ({}) },
    products: { type: translationSchema, default: () => ({}) },
    reviews: { type: translationSchema, default: () => ({}) },
    favorites: { type: translationSchema, default: () => ({}) },
    cart: { type: translationSchema, default: () => ({}) },
    rights: { type: translationSchema, default: () => ({}) },
    links: { type: [linkSchema], default: [] },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("Footer", footerSchema);
