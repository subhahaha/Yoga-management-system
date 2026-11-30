const router = require("express").Router();
const wrap = require("../middleware/asyncHandler");
const { signup, login, me, logout } = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const { uploadPhoto } = require("../middleware/upload");

router.post("/signup", uploadPhoto, wrap(signup));
router.post("/login", wrap(login));
router.get("/me", protect, me);
router.post("/logout", logout);

module.exports = router;
