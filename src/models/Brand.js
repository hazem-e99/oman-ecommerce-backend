const mongoose = require("mongoose");
const { id, slugify } = require("../utils/ids");

const brandSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("brand") },
    name: { type: String, required: true, trim: true },
    slug: String,
    image: { type: String, default: "" },
  },
  { timestamps: true, versionKey: false }
);

brandSchema.pre("save", function setSlug(next) {
  if (!this.slug || this.isModified("name")) this.slug = slugify(this.name);
  next();
});

module.exports = mongoose.model("Brand", brandSchema);
