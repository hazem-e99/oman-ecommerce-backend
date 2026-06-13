const mongoose = require("mongoose");
const { id, slugify } = require("../utils/ids");

const subcategorySchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("subcategory") },
    name: { type: String, required: true, trim: true },
    slug: String,
    image: { type: String, default: "" },
    category: { type: String, ref: "Category", required: true },
    category2: String,
    parent: { type: String, default: "" },
  },
  { timestamps: true, versionKey: false }
);

subcategorySchema.pre("save", function setSlug(next) {
  if (!this.slug || this.isModified("name")) this.slug = slugify(this.name);
  if (!this.category2) this.category2 = this.category;
  next();
});

module.exports = mongoose.model("Subcategory", subcategorySchema);
