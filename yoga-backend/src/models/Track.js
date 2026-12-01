const mongoose = require("mongoose");

const trackSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    audioUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    duration: { type: Number, default: 0 }, // seconds
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Track", trackSchema);
