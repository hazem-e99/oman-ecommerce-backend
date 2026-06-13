const express = require("express");
const controller = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.route("/").get(controller.getCart).post(controller.addToCart).delete(controller.clearCart);
router.put("/applyCoupon", controller.applyCoupon);
router.route("/:itemId").put(controller.updateCartItem).delete(controller.removeCartItem);

module.exports = router;
