const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/societies", require("./routes/societyRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/tracks", require("./routes/trackRoutes"));
app.get("/api/health", (req, res) => res.json({ ok: true }));

// Central error handler (catches multer errors and async throws)
app.use((err, req, res, next) => {
  console.error(err);
  const isUploadError = err.name === "MulterError" || /^(Photo|Audio) must/.test(err.message || "");
  res.status(isUploadError ? 400 : 500).json({
    message: isUploadError ? err.message : "Something went wrong",
  });
});

module.exports = app;
