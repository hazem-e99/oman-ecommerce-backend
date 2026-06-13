const express = require("express");
const controller = require("../controllers/orderController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/visa/:cartId", protect, controller.createVisaOrder);
router.post("/:cartId", protect, controller.createCashOrder);
router.get("/user/:userId", protect, controller.getUserOrders);
router.get("/", protect, restrictTo("admin", "manager"), controller.getAllOrders);
router.get("/:id", protect, controller.getOrder);
router.put("/:id", protect, restrictTo("admin", "manager"), controller.updateOrder);

module.exports = router;
