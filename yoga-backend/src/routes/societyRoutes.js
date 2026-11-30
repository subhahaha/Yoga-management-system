const router = require("express").Router();
const wrap = require("../middleware/asyncHandler");
const { list, create, remove } = require("../controllers/societyController");
const { protect, requireAdmin } = require("../middleware/auth");

router.get("/", wrap(list));
router.post("/", protect, requireAdmin, wrap(create));
router.delete("/:id", protect, requireAdmin, wrap(remove));

module.exports = router;
