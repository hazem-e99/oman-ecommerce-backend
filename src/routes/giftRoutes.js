const express = require("express");
const controller = require("../controllers/productController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const { uploadFor } = require("../utils/files");

const router = express.Router();
const upload = uploadFor("gifts");

router
  .route("/")
  .get(controller.getGifts)
  .post(
    protect,
    restrictTo("admin", "manager"),
    upload.fields([{ name: "imageCover", maxCount: 1 }, { name: "image", maxCount: 1 }, { name: "images", maxCount: 10 }]),
    controller.createGift
  );

router
  .route("/:id")
  .get(controller.getGift)
  .put(
    protect,
    restrictTo("admin", "manager"),
    upload.fields([{ name: "imageCover", maxCount: 1 }, { name: "image", maxCount: 1 }, { name: "images", maxCount: 10 }]),
    controller.updateGift
  )
  .delete(protect, restrictTo("admin", "manager"), controller.deleteGift);

module.exports = router;
