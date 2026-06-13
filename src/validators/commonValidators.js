const { body } = require("express-validator");

exports.productValidator = [
  body("title").optional().trim().notEmpty().withMessage("Title is required"),
  body("description").optional().trim().notEmpty().withMessage("Description is required"),
  body("price").optional().isFloat({ min: 0 }).withMessage("Price must be a positive number"),
  body("quantity").optional().isInt({ min: 0 }).withMessage("Quantity cannot be negative"),
];

exports.nameValidator = [
  body("name").optional().trim().notEmpty().withMessage("Name is required"),
];

exports.reviewValidator = [
  body("rating").optional().isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
  body("title").optional().trim(),
];
