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

module.exports = { uploadPhoto: upload.single("photo") };
