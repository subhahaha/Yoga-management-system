const router = require("express").Router();
const wrap = require("../middleware/asyncHandler");
const { protect, requireAdmin, requireApproved } = require("../middleware/auth");
const { uploadAudio } = require("../middleware/upload");
const { list, create, remove } = require("../controllers/trackController");

router.use(protect, requireApproved);
router.get("/", wrap(list));
router.post("/", requireAdmin, uploadAudio, wrap(create));
router.delete("/:id", requireAdmin, wrap(remove));

module.exports = router;
