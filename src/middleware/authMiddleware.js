const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ status: "fail", message: "Authentication required" });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) throw new Error("JWT_SECRET environment variable is not set");
    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findById(decoded.id).select("-password");
    if (!user || user.active === false) {
      return res.status(401).json({ status: "fail", message: "User no longer exists or is inactive" });
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({ status: "fail", message: "Invalid or expired token" });
  }
}

function restrictTo(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ status: "fail", message: "You do not have permission to perform this action" });
    }
    next();
  };
}

module.exports = { protect, restrictTo };
