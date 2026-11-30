const mongoose = require("mongoose");
const Event = require("../models/Event");
const Society = require("../models/Society");

const AUDIENCES = ["all", "ward", "society"];

// Validates the audience fields and returns { audience, ward, society } or { error }
async function resolveTargeting({ audience, ward, society }) {
  if (!AUDIENCES.includes(audience)) return { error: "Audience must be all, ward or society" };

  if (audience === "all") return { audience, ward: null, society: null };

  if (audience === "ward") {
    const w = Number(ward);
    if (!Number.isInteger(w) || w < 1) return { error: "A valid ward number is required" };
    return { audience, ward: w, society: null };
  }

  // society event: ward is taken from the society itself so they can never disagree
  if (!mongoose.isValidObjectId(society)) return { error: "Please choose a society" };
  const soc = await Society.findById(society);
  if (!soc) return { error: "Society not found" };
  return { audience, ward: soc.ward, society: soc._id };
}

function validateBasics({ title, description, startsAt }, partial = false) {
  if (!partial || title !== undefined)
    if (!title?.trim()) return "Title is required";
  if (!partial || description !== undefined)
    if (!description?.trim()) return "Description is required";
  if (!partial || startsAt !== undefined)
    if (!startsAt || Number.isNaN(new Date(startsAt).getTime())) return "A valid date and time is required";
  return null;
}

// What a member is allowed to see
function visibilityFilter(user) {
  return {
    $or: [
      { audience: "all" },
      { audience: "ward", ward: user.ward },
      { audience: "society", society: user.society._id || user.society },
    ],
  };
}

// POST /api/events  (admin)
exports.create = async (req, res) => {
  const problem = validateBasics(req.body);
  if (problem) return res.status(400).json({ message: problem });

  const target = await resolveTargeting(req.body);
  if (target.error) return res.status(400).json({ message: target.error });

  const { title, description, startsAt, location } = req.body;
  const event = await Event.create({
    title,
    description,
    startsAt: new Date(startsAt),
    location: location || "",
    ...target,
    createdBy: req.user._id,
  });
  await event.populate("society", "name ward");
  res.status(201).json({ event });
};

// GET /api/events?when=upcoming|past&page=1&limit=20
// Members (approved): only events meant for them. Admin: every event (optional ?audience=, ?ward=).
exports.list = async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 50);
  const past = req.query.when === "past";

  const filter = req.user.role === "admin" ? {} : visibilityFilter(req.user);
  if (req.user.role === "admin") {
    if (AUDIENCES.includes(req.query.audience)) filter.audience = req.query.audience;
    if (req.query.ward) filter.ward = Number(req.query.ward);
  }
  filter.startsAt = past ? { $lt: new Date() } : { $gte: new Date() };

  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate("society", "name ward")
      .populate("createdBy", "firstName lastName")
      .sort({ startsAt: past ? -1 : 1 }) // upcoming: soonest first, past: most recent first
      .skip((page - 1) * limit)
      .limit(limit),
    Event.countDocuments(filter),
  ]);

  res.json({ events, total, page, pages: Math.ceil(total / limit) });
};

// GET /api/events/:id
exports.getOne = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Event not found" });

  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") Object.assign(filter, visibilityFilter(req.user));

  // 404 (not 403) when it isn't theirs, so members can't probe for other wards' events
  const event = await Event.findOne(filter).populate("society", "name ward");
  if (!event) return res.status(404).json({ message: "Event not found" });
  res.json({ event });
};

// PATCH /api/events/:id  (admin)
exports.update = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Event not found" });
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: "Event not found" });

  const problem = validateBasics(req.body, true);
  if (problem) return res.status(400).json({ message: problem });

  const { title, description, startsAt, location } = req.body;
  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (startsAt !== undefined) event.startsAt = new Date(startsAt);
  if (location !== undefined) event.location = location;

  if (req.body.audience !== undefined) {
    const target = await resolveTargeting(req.body);
    if (target.error) return res.status(400).json({ message: target.error });
    Object.assign(event, target);
  }

  await event.save();
  await event.populate("society", "name ward");
  res.json({ event });
};

// DELETE /api/events/:id  (admin)
exports.remove = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Event not found" });
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) return res.status(404).json({ message: "Event not found" });
  res.json({ message: "Deleted" });
};
