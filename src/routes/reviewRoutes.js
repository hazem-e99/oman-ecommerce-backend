const express = require("express");
const controller = require("../controllers/reviewController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", controller.getReviews);
router.get("/:id", protect, restrictTo("admin", "manager"), controller.getReview);
router.put("/:id", protect, controller.updateReview);
router.delete("/:id", protect, controller.deleteReview);

module.exports = router;
