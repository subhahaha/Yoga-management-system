const mongoose = require("mongoose");

const societySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // normalized name so "Shree Society" and "shree society" can't both exist in a ward
    nameKey: { type: String, required: true },
    ward: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

societySchema.pre("validate", function (next) {
  if (this.name) this.nameKey = this.name.trim().replace(/\s+/g, " ").toLowerCase();
  next();
});

societySchema.index({ ward: 1, nameKey: 1 }, { unique: true });

module.exports = mongoose.model("Society", societySchema);
