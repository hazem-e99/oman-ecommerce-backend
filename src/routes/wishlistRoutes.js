const express = require("express");
const controller = require("../controllers/wishlistController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.route("/").get(controller.getWishlist).post(controller.addToWishlist);
router.delete("/:productId", controller.removeFromWishlist);

module.exports = router;
