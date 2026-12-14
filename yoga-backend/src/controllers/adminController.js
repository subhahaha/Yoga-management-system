const mongoose = require("mongoose");
const User = require("../models/User");

const STATUSES = ["pending", "approved", "rejected"];

// GET /api/admin/users?status=pending&ward=5&society=<id>&q=ram&page=1&limit=20
exports.listUsers = async (req, res) => {
  const { status, ward, society, q } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);

  const filter = { role: "member" };
  if (status) {
    if (!STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status" });
    filter.status = status;
  }
  if (ward) filter.ward = Number(ward);
  if (society && mongoose.isValidObjectId(society)) filter.society = society;
  if (q?.trim()) {
    const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ firstName: rx }, { middleName: rx }, { lastName: rx }, { email: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .populate("society", "name ward")
      .sort({ createdAt: -1 }) // newest signups first
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({ users, total, page, pages: Math.ceil(total / limit) });
};

// GET /api/admin/users/:id  (full detail: name, address, photo)
exports.getUser = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ message: "Invalid user id" });
  const user = await User.findById(req.params.id)
    .populate("society", "name ward")
    .populate("reviewedBy", "firstName lastName");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
};

// PATCH /api/admin/users/:id/status   body: { status: "approved" | "rejected" | "pending", reason? }
exports.setStatus = async (req, res) => {
  const { status, reason } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status" });
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ message: "Invalid user id" });

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  if (user.role === "admin")
    return res.status(400).json({ message: "Admin accounts can't be changed here" });

  user.status = status;
  user.reviewedBy = status === "pending" ? null : req.user._id;
  user.reviewedAt = status === "pending" ? null : new Date();
  user.rejectionReason = status === "rejected" ? (reason || "").trim() : "";
  await user.save();

  await user.populate("society", "name ward");
  res.json({ user });
};

// GET /api/admin/stats  (counts for the dashboard header)
exports.stats = async (req, res) => {
  // optional ?ward= and ?society= so the counts match the filtered member list
  const match = { role: "member" };
  if (req.query.ward) match.ward = Number(req.query.ward);
  if (req.query.society && mongoose.isValidObjectId(req.query.society))
    match.society = new mongoose.Types.ObjectId(req.query.society);

  const [byStatus, byWard] = await Promise.all([
    User.aggregate([{ $match: match }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    User.aggregate([
      { $match: { ...match, status: "approved" } },
      { $group: { _id: "$ward", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);
  const counts = { pending: 0, approved: 0, rejected: 0 };
  byStatus.forEach((r) => (counts[r._id] = r.count));
  res.json({ counts, approvedByWard: byWard.map((r) => ({ ward: r._id, count: r.count })) });
};
