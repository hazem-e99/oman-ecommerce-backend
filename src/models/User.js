const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { id } = require("../utils/ids");

const addressSchema = new mongoose.Schema(
  {
    alias: String,
    details: String,
    phone: String,
    city: String,
    postalCode: String,
    name: String,
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => id("user") },
    firstName: String,
    lastName: String,
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, default: "" },
    address: String,
    addresses: { type: [addressSchema], default: [] },
    gender: String,
    birthDate: Date,
    role: { type: String, enum: ["user", "manager", "admin"], default: "user" },
    avatar: String,
    profileImage: String,
    active: { type: Boolean, default: true },
    passwordResetCode: String,
    passwordResetExpires: Date,
    passwordResetVerified: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model("User", userSchema);
