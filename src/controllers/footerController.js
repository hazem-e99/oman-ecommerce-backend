const Footer = require("../models/Footer");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const defaults = {
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  addressAr: "",
  hours: "",
  hoursAr: "",
  instagram: "",
  facebook: "",
  twitter: "",
  brand: { en: "Watani", ar: "وطني" },
  description: { en: "Traditional ecommerce store", ar: "متجر للمنتجات التقليدية" },
  quickLinks: { en: "Quick Links", ar: "روابط سريعة" },
  contactInfo: { en: "Contact Info", ar: "معلومات التواصل" },
  rights: { en: "All rights reserved.", ar: "جميع الحقوق محفوظة." },
  links: [
    { href: "/", labelEn: "Home", labelAr: "الرئيسية", order: 1, isActive: true },
    { href: "/products", labelEn: "Products", labelAr: "المنتجات", order: 2, isActive: true },
    { href: "/wishlist", labelEn: "Wishlist", labelAr: "المفضلة", order: 3, isActive: true },
    { href: "/cart", labelEn: "Cart", labelAr: "السلة", order: 4, isActive: true },
  ],
};

async function getOrCreateFooter() {
  return Footer.findOneAndUpdate({ singleton: "footer" }, { $setOnInsert: defaults }, { upsert: true, new: true });
}

exports.getFooter = asyncHandler(async (_req, res) => {
  sendSuccess(res, await getOrCreateFooter());
});

exports.updateFooter = asyncHandler(async (req, res) => {
  const footer = await Footer.findOneAndUpdate(
    { singleton: "footer" },
    { ...req.body, singleton: "footer" },
    { upsert: true, new: true, runValidators: true }
  );
  sendSuccess(res, footer);
});
