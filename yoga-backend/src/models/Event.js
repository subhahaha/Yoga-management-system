const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    startsAt: { type: Date, required: true },
    location: { type: String, trim: true, default: "" },

    // who can see it: everyone, one ward, or one society
    audience: { type: String, enum: ["all", "ward", "society"], required: true },
    ward: { type: Number, min: 1, default: null }, // set for "ward" and "society" events
    society: { type: mongoose.Schema.Types.ObjectId, ref: "Society", default: null }, // set for "society" events

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

eventSchema.index({ audience: 1, ward: 1, society: 1, startsAt: 1 });

module.exports = mongoose.model("Event", eventSchema);
