const router = require("express").Router();
const wrap = require("../middleware/asyncHandler");
const { protect, requireAdmin } = require("../middleware/auth");
const { listUsers, getUser, setStatus, stats } = require("../controllers/adminController");

router.use(protect, requireAdmin);

router.get("/stats", wrap(stats));
router.get("/users", wrap(listUsers));
router.get("/users/:id", wrap(getUser));
router.patch("/users/:id/status", wrap(setStatus));

module.exports = router;
