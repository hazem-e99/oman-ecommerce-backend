const express = require("express");
const taxonomy = require("../controllers/taxonomyController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const { uploadFor } = require("../utils/files");

const router = express.Router();
const upload = uploadFor("brands");

router
  .route("/")
  .get(taxonomy.brands.list)
  .post(protect, restrictTo("admin", "manager"), upload.single("image"), taxonomy.brands.create);

router
  .route("/:id")
  .get(taxonomy.brands.get)
  .put(protect, restrictTo("admin", "manager"), upload.single("image"), taxonomy.brands.update)
  .delete(protect, restrictTo("admin", "manager"), taxonomy.brands.remove);

module.exports = router;
