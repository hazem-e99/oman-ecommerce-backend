const Review = require("../models/Review");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

async function refreshProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: "$product", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const update = stats[0]
    ? { ratingsAverage: Number(stats[0].avg.toFixed(1)), ratingsQuantity: stats[0].count, reviewsCount: stats[0].count }
    : { ratingsAverage: 0, ratingsQuantity: 0, reviewsCount: 0 };
  await Product.findByIdAndUpdate(productId, update);
}

function populateReview(query) {
  return query.populate("user").populate("product");
}

exports.getReviews = asyncHandler(async (_req, res) => {
  sendSuccess(res, await populateReview(Review.find().sort({ createdAt: -1 })));
});

exports.getReview = asyncHandler(async (req, res) => {
  const review = await populateReview(Review.findById(req.params.id));
  if (!review) return res.status(404).json({ status: "fail", message: "Review not found" });
  sendSuccess(res, review);
});

exports.getProductReviews = asyncHandler(async (req, res) => {
  sendSuccess(res, await populateReview(Review.find({ product: req.params.productId }).sort({ createdAt: -1 })));
});

exports.createReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product || product.isGift) return res.status(404).json({ status: "fail", message: "Product not found" });
  const review = await Review.create({
    product: req.params.productId,
    user: req.user._id,
    rating: req.body.rating,
    title: req.body.title || req.body.comment || "",
    comment: req.body.comment,
  });
  await refreshProductRating(req.params.productId);
  sendSuccess(res, await populateReview(Review.findById(review._id)), 201);
});

exports.updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ status: "fail", message: "Review not found" });
  if (req.user.role !== "admin" && String(review.user) !== String(req.user._id)) {
    return res.status(403).json({ status: "fail", message: "You can only update your own review" });
  }
  review.rating = req.body.rating ?? review.rating;
  review.title = req.body.title ?? req.body.comment ?? review.title;
  review.comment = req.body.comment ?? review.comment;
  await review.save();
  await refreshProductRating(review.product);
  sendSuccess(res, await populateReview(Review.findById(review._id)));
});

exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ status: "fail", message: "Review not found" });
  if (req.user.role !== "admin" && String(review.user) !== String(req.user._id)) {
    return res.status(403).json({ status: "fail", message: "You can only delete your own review" });
  }
  const productId = review.product;
  await review.deleteOne();
  await refreshProductRating(productId);
  res.status(204).send();
});
