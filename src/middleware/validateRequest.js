const { validationResult } = require("express-validator");

function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ status: "fail", error: errors.array(), message: errors.array()[0]?.msg });
  }
  next();
}

module.exports = validateRequest;
