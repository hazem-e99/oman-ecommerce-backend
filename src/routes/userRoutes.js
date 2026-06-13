const express = require("express");
const controller = require("../controllers/userController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const { uploadFor } = require("../utils/files");

const router = express.Router();
const upload = uploadFor("users");

router.get("/getMe", protect, controller.getMe);
router.put("/updateMyData", protect, upload.single("avatar"), controller.updateMyData);
router.put("/changeMyPassword", protect, controller.changeMyPassword);
router.delete("/deactivateMyAccount", protect, controller.deactivateMyAccount);

router.use(protect, restrictTo("admin", "manager"));
router.route("/").get(controller.getUsers).post(controller.createUser);
router.put("/changePassword/:id", controller.changeUserPassword);
router.route("/:id").get(controller.getUser).put(controller.updateUser).delete(controller.deleteUser);
router.patch("/:id/toggle-active", controller.toggleUserActive);

module.exports = router;
