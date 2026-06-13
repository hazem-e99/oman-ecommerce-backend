const express = require("express");
const taxonomy = require("../controllers/taxonomyController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const { uploadFor } = require("../utils/files");

const router = express.Router();
const upload = uploadFor("categories");

router
  .route("/")
  .get(taxonomy.categories.list)
  .post(protect, restrictTo("admin", "manager"), upload.single("image"), taxonomy.categories.create);

router
  .route("/:id")
  .get(taxonomy.categories.get)
  .put(protect, restrictTo("admin", "manager"), upload.single("image"), taxonomy.categories.update)
  .delete(protect, restrictTo("admin", "manager"), taxonomy.categories.remove);

router
  .route("/:categoryId/subcategories")
  .get(taxonomy.getSubcategoriesByCategory)
  .post(protect, restrictTo("admin", "manager"), taxonomy.createSubcategory);

module.exports = router;
