const mongoose = require("mongoose");
const Track = require("../models/Track");
const { uploadBuffer, deleteFile } = require("../config/cloudinary");

// GET /api/tracks
exports.list = async (req, res) => {
  const tracks = await Track.find().sort({ createdAt: -1 });
  res.json({ tracks });
};

// POST /api/tracks  (admin, multipart: title + audio file)
exports.create = async (req, res) => {
  const title = (req.body.title || "").trim();
  if (!title) return res.status(400).json({ message: "Title is required" });
  if (!req.file) return res.status(400).json({ message: "Audio file is required" });

  // Cloudinary stores audio under the "video" resource type
  const up = await uploadBuffer(req.file.buffer, "yoga/music", "video");
  try {
    const track = await Track.create({
      title,
      audioUrl: up.secure_url,
      publicId: up.public_id,
      duration: Math.round(up.duration || 0),
      uploadedBy: req.user._id,
    });
    res.status(201).json({ track });
  } catch (err) {
    await deleteFile(up.public_id, "video").catch(() => {});
    throw err;
  }
};

// DELETE /api/tracks/:id  (admin)
exports.remove = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Track not found" });
  const track = await Track.findByIdAndDelete(req.params.id);
  if (!track) return res.status(404).json({ message: "Track not found" });
  await deleteFile(track.publicId, "video").catch(() => {});
  res.json({ message: "Deleted" });
};
