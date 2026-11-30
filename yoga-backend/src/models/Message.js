const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    ward: { type: Number, required: true, min: 1 },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

messageSchema.index({ ward: 1, createdAt: -1 });

module.exports = mongoose.model("Message", messageSchema);
