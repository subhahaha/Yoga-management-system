const router = require("express").Router();
const wrap = require("../middleware/asyncHandler");
const { protect, requireAdmin, requireApproved } = require("../middleware/auth");
const { create, list, getOne, update, remove } = require("../controllers/eventController");

router.use(protect, requireApproved); // pending members get nothing; admins pass

router.get("/", wrap(list));
router.get("/:id", wrap(getOne));
router.post("/", requireAdmin, wrap(create));
router.patch("/:id", requireAdmin, wrap(update));
router.delete("/:id", requireAdmin, wrap(remove));

module.exports = router;
