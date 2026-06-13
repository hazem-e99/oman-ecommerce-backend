const User = require("../models/User");
const { signToken, publicUser } = require("./authController");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

exports.getUsers = asyncHandler(async (_req, res) => {
  sendSuccess(res, await User.find().select("-password").sort({ createdAt: -1 }));
});

exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) return res.status(404).json({ status: "fail", message: "User not found" });
  sendSuccess(res, user);
});

exports.createUser = asyncHandler(async (req, res) => {
  const user = await User.create(req.body);
  sendSuccess(res, publicUser(user), 201);
});

exports.updateUser = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  delete data.password;
  const user = await User.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true }).select("-password");
  if (!user) return res.status(404).json({ status: "fail", message: "User not found" });
  sendSuccess(res, user);
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { active: false }, { new: true }).select("-password");
  if (!user) return res.status(404).json({ status: "fail", message: "User not found" });
  sendSuccess(res, user);
});

exports.toggleUserActive = asyncHandler(async (req, res) => {
  const current = await User.findById(req.params.id).select("active");
  if (!current) return res.status(404).json({ status: "fail", message: "User not found" });
  const user = await User.findByIdAndUpdate(req.params.id, { active: !current.active }, { new: true }).select("-password");
  sendSuccess(res, user);
});

exports.changeUserPassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("+password");
  if (!user) return res.status(404).json({ status: "fail", message: "User not found" });
  user.password = req.body.password;
  await user.save();
  sendSuccess(res, publicUser(user));
});

exports.getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, req.user);
});

exports.updateMyData = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  delete data.password;
  delete data.role;
  if (req.file) data.avatar = `/uploads/users/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(req.user._id, data, { new: true, runValidators: true }).select("-password");
  sendSuccess(res, user);
});

exports.changeMyPassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(req.body.currentPassword))) {
    return res.status(401).json({ status: "fail", message: "Current password is incorrect" });
  }
  if (req.body.rePassword && req.body.password !== req.body.rePassword) {
    return res.status(400).json({ status: "fail", message: "Passwords do not match" });
  }
  user.password = req.body.password;
  await user.save();
  const token = signToken(user);
  res.json({ status: "success", token, data: { user: publicUser(user) } });
});

exports.deactivateMyAccount = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { active: false });
  res.status(204).send();
});
