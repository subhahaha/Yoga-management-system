const mongoose = require("mongoose");
const Message = require("../models/Message");

// GET /api/messages?ward=5&before=<ISO date>&limit=50
// Members always get their own ward; admins choose with ?ward=
exports.list = async (req, res) => {
  const ward = req.user.role === "admin" ? Number(req.query.ward) : req.user.ward;
  if (!Number.isInteger(ward) || ward < 1) return res.status(400).json({ message: "A ward is required" });

  const limit = Math.min(Math.max(parseInt(req.query.limit) || 50, 1), 100);
  const filter = { ward };
  if (req.query.before) {
    const d = new Date(req.query.before);
    if (!Number.isNaN(d.getTime())) filter.createdAt = { $lt: d };
  }

  const rows = await Message.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit + 1)
    .populate("sender", "firstName lastName photoUrl role");

  res.json({ messages: rows.slice(0, limit).reverse(), hasMore: rows.length > limit });
};

// DELETE /api/messages/:id  (admin) - also removes it live for everyone in the room
exports.remove = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Message not found" });
  const msg = await Message.findByIdAndDelete(req.params.id);
  if (!msg) return res.status(404).json({ message: "Message not found" });
  req.app.get("io")?.to(`ward:${msg.ward}`).emit("message:deleted", { id: msg._id });
  res.json({ message: "Deleted" });
};
