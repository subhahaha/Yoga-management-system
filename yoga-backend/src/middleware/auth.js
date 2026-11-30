const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Reads the JWT from the httpOnly cookie and loads the user
async function protect(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ message: "Not logged in" });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).populate("society", "name ward");
    if (!user) return res.status(401).json({ message: "User no longer exists" });
    if (user.status === "rejected")
      return res.status(403).json({ message: "Your account was not approved" });

    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired session" });
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admins only" });
  next();
}

// Use this on events, chat and songs routes: pending members get nothing
function requireApproved(req, res, next) {
  if (req.user.role !== "admin" && req.user.status !== "approved")
    return res.status(403).json({ message: "Your account is waiting for admin approval" });
  next();
}

module.exports = { protect, requireAdmin, requireApproved };
