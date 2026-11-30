const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Society = require("../models/Society");
const { uploadBuffer, deleteImage } = require("../config/cloudinary");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setAuthCookie(res, userId) {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function publicUser(u) {
  return {
    id: u._id,
    firstName: u.firstName,
    middleName: u.middleName,
    lastName: u.lastName,
    email: u.email,
    ward: u.ward,
    society: u.society,
    tole: u.tole,
    photoUrl: u.photoUrl,
    role: u.role,
    status: u.status,
  };
}

// POST /api/auth/signup  (multipart/form-data, photo field = "photo")
exports.signup = async (req, res) => {
  const { firstName, middleName, lastName, email, password, ward, society, tole } = req.body;

  if (!firstName?.trim() || !lastName?.trim())
    return res.status(400).json({ message: "First name and last name are required" });
  if (!EMAIL_RE.test(email || ""))
    return res.status(400).json({ message: "A valid email is required" });
  if (!password || password.length < 8)
    return res.status(400).json({ message: "Password must be at least 8 characters" });

  const wardNum = Number(ward);
  if (!Number.isInteger(wardNum) || wardNum < 1)
    return res.status(400).json({ message: "A valid ward number is required" });
  if (!req.file) return res.status(400).json({ message: "Photo is required" });

  // society must exist AND belong to the chosen ward
  const soc = await Society.findById(society).catch(() => null);
  if (!soc || soc.ward !== wardNum)
    return res.status(400).json({ message: "Please choose a society from your ward" });

  if (await User.exists({ email: email.toLowerCase().trim() }))
    return res.status(409).json({ message: "This email is already registered" });

  const uploaded = await uploadBuffer(req.file.buffer, "yoga/members");
  try {
    await User.create({
      firstName,
      middleName: middleName || "",
      lastName,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      ward: wardNum,
      society: soc._id,
      tole: tole || "",
      photoUrl: uploaded.secure_url,
      photoPublicId: uploaded.public_id,
    });
  } catch (err) {
    await deleteImage(uploaded.public_id).catch(() => {});
    throw err;
  }

  res.status(201).json({
    message: "Signup complete. You can now log in. An admin will review and approve your account.",
  });
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || "").toLowerCase().trim() })
    .select("+passwordHash")
    .populate("society", "name ward");

  if (!user || !(await bcrypt.compare(password || "", user.passwordHash)))
    return res.status(401).json({ message: "Incorrect email or password" });
  if (user.status === "rejected")
    return res.status(403).json({ message: "Your account was not approved" });

  setAuthCookie(res, user._id);
  res.json({ user: publicUser(user) }); // status may be "pending" -> frontend shows the general page
};

// GET /api/auth/me
exports.me = (req, res) => res.json({ user: publicUser(req.user) });

// POST /api/auth/logout
exports.logout = (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
};
