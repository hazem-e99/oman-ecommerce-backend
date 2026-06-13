const express = require("express");
const controller = require("../controllers/productController");
const reviewController = require("../controllers/reviewController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateRequest");
const { productValidator, reviewValidator } = require("../validators/commonValidators");
const { uploadFor } = require("../utils/files");

const router = express.Router();
const upload = uploadFor("products");

router
  .route("/")
  .get(controller.getProducts)
  .post(
    protect,
    restrictTo("admin", "manager"),
    upload.fields([{ name: "imageCover", maxCount: 1 }, { name: "image", maxCount: 1 }, { name: "images", maxCount: 10 }]),
    productValidator,
    validate,
    controller.createProduct
  );

router
  .route("/:id")
  .get(controller.getProduct)
  .put(
    protect,
    restrictTo("admin", "manager"),
    upload.fields([{ name: "imageCover", maxCount: 1 }, { name: "image", maxCount: 1 }, { name: "images", maxCount: 10 }]),
    productValidator,
    validate,
    controller.updateProduct
  )
  .delete(protect, restrictTo("admin", "manager"), controller.deleteProduct);

router
  .route("/:productId/reviews")
  .get(reviewController.getProductReviews)
  .post(protect, reviewValidator, validate, reviewController.createReview);

module.exports = router;
