const { body } = require("express-validator");

exports.signupValidator = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

exports.loginValidator = [
  body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

exports.forgotPasswordValidator = [
  body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
];

exports.resetCodeValidator = [
  body("resetCode").isLength({ min: 6, max: 6 }).withMessage("Reset code must be 6 digits"),
];

exports.resetPasswordValidator = [
  body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("newPassword").optional().isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("password").optional().isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];
