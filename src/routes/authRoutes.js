const express = require("express");
const auth = require("../controllers/authController");
const validate = require("../middleware/validateRequest");
const v = require("../validators/authValidators");

const router = express.Router();

router.post("/signup", v.signupValidator, validate, auth.signup);
router.post("/login", v.loginValidator, validate, auth.login);
router.post("/forgetPassword", v.forgotPasswordValidator, validate, auth.forgotPassword);
router.post("/verifyResetCode", v.resetCodeValidator, validate, auth.verifyResetCode);
router.put("/resetPassword", v.resetPasswordValidator, validate, auth.resetPassword);

module.exports = router;
