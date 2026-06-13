const Category = require("../models/Category");
const Brand = require("../models/Brand");
const Subcategory = require("../models/Subcategory");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { fileUrl } = require("../utils/files");

function crud(Model, folder, label) {
  return {
    list: asyncHandler(async (_req, res) => sendSuccess(res, await Model.find().sort({ createdAt: 1 }))),
    get: asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) return res.status(404).json({ status: "fail", message: `${label} not found` });
      sendSuccess(res, doc);
    }),
    create: asyncHandler(async (req, res) => {
      const data = { ...req.body };
      if (req.file) data.image = fileUrl(folder, req.file);
      const doc = await Model.create(data);
      sendSuccess(res, doc, 201);
    }),
    update: asyncHandler(async (req, res) => {
      const data = { ...req.body };
      if (req.file) data.image = fileUrl(folder, req.file);
      const doc = await Model.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
      if (!doc) return res.status(404).json({ status: "fail", message: `${label} not found` });
      sendSuccess(res, doc);
    }),
    remove: asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ status: "fail", message: `${label} not found` });
      res.status(204).send();
    }),
  };
}

exports.categories = crud(Category, "categories", "Category");
exports.brands = crud(Brand, "brands", "Brand");

exports.listSubcategories = asyncHandler(async (_req, res) => {
  sendSuccess(res, await Subcategory.find().populate("category").sort({ createdAt: 1 }));
});

exports.getSubcategory = asyncHandler(async (req, res) => {
  const sub = await Subcategory.findById(req.params.id).populate("category");
  if (!sub) return res.status(404).json({ status: "fail", message: "Subcategory not found" });
  sendSuccess(res, sub);
});

exports.getSubcategoriesByCategory = asyncHandler(async (req, res) => {
  const subs = await Subcategory.find({ category: req.params.categoryId }).populate("category").sort({ createdAt: 1 });
  sendSuccess(res, subs);
});

exports.createSubcategory = asyncHandler(async (req, res) => {
  const category = req.params.categoryId || req.body.category;
  const data = { ...req.body, category };
  if (req.file) data.image = fileUrl("subcategories", req.file);
  const sub = await Subcategory.create(data);
  sendSuccess(res, await Subcategory.findById(sub._id).populate("category"), 201);
});

exports.updateSubcategory = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (req.file) data.image = fileUrl("subcategories", req.file);
  const sub = await Subcategory.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true }).populate("category");
  if (!sub) return res.status(404).json({ status: "fail", message: "Subcategory not found" });
  sendSuccess(res, sub);
});

exports.deleteSubcategory = asyncHandler(async (req, res) => {
  const sub = await Subcategory.findByIdAndDelete(req.params.id);
  if (!sub) return res.status(404).json({ status: "fail", message: "Subcategory not found" });
  res.status(204).send();
});
