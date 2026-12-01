const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype))
      return cb(new Error("Photo must be a JPG, PNG or WEBP image"));
    cb(null, true);
  },
});

const audio = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (req, file, cb) => {
    const ok = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/ogg", "audio/mp4", "audio/x-m4a", "audio/aac"];
    if (!ok.includes(file.mimetype)) return cb(new Error("Audio must be an MP3, WAV, OGG or M4A file"));
    cb(null, true);
  },
});

module.exports = { uploadPhoto: upload.single("photo"), uploadAudio: audio.single("audio") };
