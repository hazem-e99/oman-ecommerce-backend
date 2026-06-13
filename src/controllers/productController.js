const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { fileUrl } = require("../utils/files");

function normalizeBody(body, isGift = false) {
  const data = { ...body };
  ["price", "priceAfterDiscount", "quantity", "ratingsAverage", "ratingsQuantity", "sold"].forEach((key) => {
    if (data[key] !== undefined && data[key] !== "") data[key] = Number(data[key]);
  });
  ["bestSeller", "isRecommended", "isActive"].forEach((key) => {
    if (data[key] !== undefined) data[key] = data[key] === true || data[key] === "true";
  });
  if (data.subCategories && !Array.isArray(data.subCategories)) data.subCategories = [data.subCategories];
  if (data.subcategory && !data.subCategories) data.subCategories = [data.subcategory];
  if (data.subCategories?.[0] && !data.subcategory) data.subcategory = data.subCategories[0];
  if (isGift) {
    data.isGift = true;
    data.price = 0;
    if (!data.title && data.name) data.title = data.name;
    if (!data.imageCover && data.image) data.imageCover = data.image;
  }
  return data;
}

function applyFiles(data, req, folder) {
  if (req.files?.imageCover?.[0]) data.imageCover = fileUrl(folder, req.files.imageCover[0]);
  if (req.files?.image?.[0]) data.imageCover = fileUrl(folder, req.files.image[0]);
  if (req.files?.images?.length) data.images = req.files.images.map((file) => fileUrl(folder, file));
  return data;
}

async function populateProduct(query) {
  return query.populate("category").populate("brand").populate("subcategory").populate("subCategories");
}

exports.getProducts = asyncHandler(async (req, res) => {
  const filter = { isGift: { $ne: true } };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.brand) filter.brand = req.query.brand;
  if (req.query.bestSeller !== undefined) {
    filter.bestSeller = req.query.bestSeller === "true" || req.query.bestSeller === true;
  }
  if (req.query.search) {
    filter.$or = [
      { title: { $regex: req.query.search, $options: "i" } },
      { description: { $regex: req.query.search, $options: "i" } },
    ];
  }

  let mongoQuery = Product.find(filter).sort({ createdAt: -1 });
  if (req.query.limit) mongoQuery = mongoQuery.limit(Number(req.query.limit));
  sendSuccess(res, await populateProduct(mongoQuery));
});

exports.getProduct = asyncHandler(async (req, res) => {
  const product = await populateProduct(Product.findOne({ _id: req.params.id, isGift: { $ne: true } }));
  if (!product) return res.status(404).json({ status: "fail", message: "Product not found" });
  sendSuccess(res, product);
});

exports.createProduct = asyncHandler(async (req, res) => {
  const data = applyFiles(normalizeBody(req.body, false), req, "products");
  const product = await Product.create(data);
  sendSuccess(res, await populateProduct(Product.findById(product._id)), 201);
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const data = applyFiles(normalizeBody(req.body, false), req, "products");
  // Keep bestSeller/isBestSeller in sync (pre-save hook doesn't run on findByIdAndUpdate)
  if (data.bestSeller !== undefined) data.isBestSeller = data.bestSeller;
  if (data.isBestSeller !== undefined) data.bestSeller = data.isBestSeller;
  const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ status: "fail", message: "Product not found" });
  sendSuccess(res, await populateProduct(Product.findById(product._id)));
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ status: "fail", message: "Product not found" });
  res.status(204).send();
});

exports.getGifts = asyncHandler(async (req, res) => {
  const filter = { isGift: true };
  if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };
  let mongoQuery = Product.find(filter).sort({ createdAt: -1 });
  if (req.query.limit) mongoQuery = mongoQuery.limit(Number(req.query.limit));
  sendSuccess(res, await populateProduct(mongoQuery));
});

exports.getGift = asyncHandler(async (req, res) => {
  const gift = await populateProduct(Product.findOne({ _id: req.params.id, isGift: true }));
  if (!gift) return res.status(404).json({ status: "fail", message: "Gift not found" });
  sendSuccess(res, gift);
});

exports.createGift = asyncHandler(async (req, res) => {
  const data = applyFiles(normalizeBody(req.body, true), req, "gifts");
  const gift = await Product.create(data);
  sendSuccess(res, await populateProduct(Product.findById(gift._id)), 201);
});

exports.updateGift = asyncHandler(async (req, res) => {
  const data = applyFiles(normalizeBody(req.body, true), req, "gifts");
  const gift = await Product.findOneAndUpdate({ _id: req.params.id, isGift: true }, data, { new: true, runValidators: true });
  if (!gift) return res.status(404).json({ status: "fail", message: "Gift not found" });
  sendSuccess(res, await populateProduct(Product.findById(gift._id)));
});

exports.deleteGift = asyncHandler(async (req, res) => {
  const gift = await Product.findOneAndDelete({ _id: req.params.id, isGift: true });
  if (!gift) return res.status(404).json({ status: "fail", message: "Gift not found" });
  res.status(204).send();
});
