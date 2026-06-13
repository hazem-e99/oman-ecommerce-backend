const express = require("express");
const controller = require("../controllers/footerController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", controller.getFooter);
router.put("/", protect, restrictTo("admin", "manager"), controller.updateFooter);

module.exports = router;
