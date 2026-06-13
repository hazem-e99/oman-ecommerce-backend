require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Product = require("../models/Product");
const Category = require("../models/Category");
const Brand = require("../models/Brand");
const Subcategory = require("../models/Subcategory");
const Banner = require("../models/Banner");
const Footer = require("../models/Footer");
const Coupon = require("../models/Coupon");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Wishlist = require("../models/Wishlist");
const Review = require("../models/Review");

const frontendDataDir = path.join(__dirname, "..", "..", "..", "src", "data");

function readData(file) {
  const full = path.join(frontendDataDir, file);
  if (!fs.existsSync(full)) return [];
  const parsed = JSON.parse(fs.readFileSync(full, "utf8"));
  return Array.isArray(parsed) ? parsed : parsed.data || [];
}

function stripEmptyRefs(product) {
  const next = { ...product };
  if (!next.brand) delete next.brand;
  if (!next.category) delete next.category;
  if (next.subcategory) next.subCategories = next.subCategories || [next.subcategory];
  if (!next.imageCover && next.image) next.imageCover = next.image;
  if (!next.title && next.name) next.title = next.name;
  return next;
}

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Category.deleteMany({}),
    Brand.deleteMany({}),
    Subcategory.deleteMany({}),
    Banner.deleteMany({}),
    Footer.deleteMany({}),
    Coupon.deleteMany({}),
    Order.deleteMany({}),
    Cart.deleteMany({}),
    Wishlist.deleteMany({}),
    Review.deleteMany({}),
  ]);

  const categories = readData("categories.json");
  const brands = readData("brands.json");
  const subcategories = readData("subcategories.json");
  const products = readData("products.json").map((product) => stripEmptyRefs({ ...product, isGift: false }));
  const gifts = readData("gifts.json").map((gift) =>
    stripEmptyRefs({
      ...gift,
      title: gift.title || gift.name,
      imageCover: gift.imageCover || gift.image,
      images: gift.images || [],
      quantity: gift.quantity ?? 100,
      category: gift.category || categories[0]?._id || undefined,
      isGift: true,
      price: 0,
    })
  );

  if (categories.length) await Category.insertMany(categories, { ordered: false });
  if (brands.length) await Brand.insertMany(brands, { ordered: false });
  if (subcategories.length) await Subcategory.insertMany(subcategories, { ordered: false });
  if (products.length) await Product.insertMany(products, { ordered: false });
  if (gifts.length) await Product.insertMany(gifts, { ordered: false });

  await User.create([
    {
      _id: "admin_local_user",
      name: "Admin User",
      email: "admin@admin.com",
      password: "admin123",
      phone: "+1234567890",
      role: "admin",
      active: true,
    },
    {
      _id: "demo_user",
      name: "Demo User",
      email: "user@example.com",
      password: "password123",
      phone: "+201000000000",
      role: "user",
      active: true,
    },
  ]);

  const firstProduct = products[0];
  if (firstProduct) {
    await Banner.create({
      name: firstProduct.title,
      images: [firstProduct.imageCover || "/placeholder.svg"],
      link: `/products/${firstProduct._id}`,
      isActive: true,
    });
  }

  await Footer.create({
    singleton: "footer",
    phone: "+96800000000",
    whatsapp: "+96800000000",
    email: "info@example.com",
    address: "Muscat, Oman",
    addressAr: "مسقط، عمان",
    hours: "Daily 9:00 - 21:00",
    hoursAr: "يوميا 9:00 - 21:00",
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
  });

  await Coupon.create({
    name: "SAVE10",
    discount: 10,
    expire: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  });

  const orders = readData("orders.json");
  if (orders.length) {
    await Order.insertMany(
      orders.slice(0, 20).map((order) => ({
        ...order,
        user: "demo_user",
        paymentMethodType: order.paymentMethod || "cash",
        isPaid: order.paymentMethod === "card",
        paymentStatus: order.paymentMethod === "card" ? "paid" : "pending",
      })),
      { ordered: false }
    );
  }

  console.log(`Seeded ${categories.length} categories, ${subcategories.length} subcategories, ${products.length} products, ${gifts.length} gifts.`);
  console.log("Admin login: admin@admin.com / admin123");
  console.log("Demo login: user@example.com / password123");

  await mongoose.connection.close();
}

seed().catch(async (error) => {
  console.error("Seed failed:", error);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
