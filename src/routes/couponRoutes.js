const express = require("express");
const controller = require("../controllers/couponController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, restrictTo("admin", "manager"));
router.route("/").get(controller.getCoupons).post(controller.createCoupon);
router.route("/:id").get(controller.getCoupon).put(controller.updateCoupon).delete(controller.deleteCoupon);

module.exports = router;
