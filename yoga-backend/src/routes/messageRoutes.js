const router = require("express").Router();
const wrap = require("../middleware/asyncHandler");
const { protect, requireAdmin, requireApproved } = require("../middleware/auth");
const { list, remove } = require("../controllers/messageController");

router.use(protect, requireApproved);
router.get("/", wrap(list));
router.delete("/:id", requireAdmin, wrap(remove));

module.exports = router;
