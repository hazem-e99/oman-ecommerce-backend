const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET environment variable is not set");
  return jwt.sign({ id: user._id, role: user.role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "30d",
  });
}

function publicUser(user) {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.passwordResetCode;
  delete obj.passwordResetExpires;
  delete obj.passwordResetVerified;
  return obj;
}

exports.signup = asyncHandler(async (req, res) => {
  const { name, email, password, passwordConfirm, phone } = req.body;
  if (passwordConfirm && password !== passwordConfirm) {
    return res.status(400).json({ status: "fail", message: "Passwords do not match" });
  }

  const exists = await User.findOne({ email: String(email).toLowerCase() });
  if (exists) {
    return res.status(409).json({ status: "fail", message: "Email already exists" });
  }

  const user = await User.create({ name, email, password, phone });
  const token = signToken(user);
  res.status(201).json({ status: "success", token, data: { user: publicUser(user) } });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase(), active: { $ne: false } }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ status: "fail", message: "Invalid email or password" });
  }

  const token = signToken(user);
  res.json({ status: "success", token, data: { user: publicUser(user) } });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!user) {
    return res.status(404).json({ status: "fail", message: "Email not found" });
  }

  const resetCode = String(crypto.randomInt(100000, 999999));
  user.passwordResetCode = crypto.createHash("sha256").update(resetCode).digest("hex");
  user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
  user.passwordResetVerified = false;
  await user.save({ validateBeforeSave: false });

  res.json({
    status: "success",
    message: "Reset code generated. In development, use the returned resetCode.",
    resetCode,
  });
});

exports.verifyResetCode = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash("sha256").update(String(req.body.resetCode)).digest("hex");
  const user = await User.findOne({
    passwordResetCode: hashed,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({ status: "fail", message: "Invalid or expired reset code" });
  }

  user.passwordResetVerified = true;
  await user.save({ validateBeforeSave: false });
  res.json({ status: "success", message: "Reset code verified" });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { email, newPassword, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase() });
  if (!user) {
    return res.status(404).json({ status: "fail", message: "Email not found" });
  }

  user.password = newPassword || password;
  user.passwordResetCode = undefined;
  user.passwordResetExpires = undefined;
  user.passwordResetVerified = false;
  await user.save();

  const token = signToken(user);
  res.json({ status: "success", token, data: { user: publicUser(user) } });
});

exports.signToken = signToken;
exports.publicUser = publicUser;
