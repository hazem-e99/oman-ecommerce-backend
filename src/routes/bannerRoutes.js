const express = require("express");
const controller = require("../controllers/bannerController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const { uploadFor } = require("../utils/files");

const router = express.Router();
const upload = uploadFor("banners");
const admin = [protect, restrictTo("admin", "manager")];

router.route("/").get(controller.listBanners).post(...admin, upload.single("image"), controller.createBanner);
router.route("/:id").get(controller.getBanner).put(...admin, upload.single("image"), controller.updateBanner).delete(...admin, controller.deleteBanner);
router.post("/:id/image", ...admin, upload.single("image"), controller.uploadBannerImage);

module.exports = router;
