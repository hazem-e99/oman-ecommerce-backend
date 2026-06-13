const mongoose = require("mongoose");
const { id, slugify } = require("../utils/ids");

const categorySchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("category") },
    name: { type: String, required: true, trim: true },
    slug: String,
    image: { type: String, default: "" },
  },
  { timestamps: true, versionKey: false }
);

categorySchema.pre("save", function setSlug(next) {
  if (!this.slug || this.isModified("name")) this.slug = slugify(this.name);
  next();
});

module.exports = mongoose.model("Category", categorySchema);
