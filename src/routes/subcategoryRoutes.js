const express = require("express");
const taxonomy = require("../controllers/taxonomyController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const { uploadFor } = require("../utils/files");

const router = express.Router();
const upload = uploadFor("subcategories");

router
  .route("/")
  .get(taxonomy.listSubcategories)
  .post(protect, restrictTo("admin", "manager"), upload.single("image"), taxonomy.createSubcategory);

router
  .route("/:id")
  .get(taxonomy.getSubcategory)
  .put(protect, restrictTo("admin", "manager"), upload.single("image"), taxonomy.updateSubcategory)
  .delete(protect, restrictTo("admin", "manager"), taxonomy.deleteSubcategory);

module.exports = router;
