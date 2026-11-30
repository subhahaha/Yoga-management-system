const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    middleName: { type: String, trim: true, default: "" },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },

    ward: { type: Number, required: true, min: 1 },
    society: { type: mongoose.Schema.Types.ObjectId, ref: "Society", required: true },
    tole: { type: String, trim: true, default: "" }, // optional street / tole detail

    photoUrl: { type: String, required: true },
    photoPublicId: { type: String, required: true },

    role: { type: String, enum: ["member", "admin"], default: "member" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
