const Society = require("../models/Society");
const User = require("../models/User");

// GET /api/societies?ward=5   (public: feeds the signup dropdown)
exports.list = async (req, res) => {
  const filter = { nameKey: { $ne: "admin office" } }; // hide the admin placeholder
  if (req.query.ward) filter.ward = Number(req.query.ward);
  const societies = await Society.find(filter).sort({ ward: 1, name: 1 });
  res.json({ societies });
};

// POST /api/societies   (admin)  body: { name, ward }
exports.create = async (req, res) => {
  const { name, ward } = req.body;
  const wardNum = Number(ward);
  if (!name?.trim() || !Number.isInteger(wardNum) || wardNum < 1)
    return res.status(400).json({ message: "Society name and a valid ward are required" });
  try {
    const society = await Society.create({ name, ward: wardNum });
    res.status(201).json({ society });
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ message: "This society already exists in that ward" });
    throw err;
  }
};

// DELETE /api/societies/:id   (admin) - blocked while members belong to it
exports.remove = async (req, res) => {
  if (await User.exists({ society: req.params.id }))
    return res.status(409).json({ message: "Members belong to this society; cannot delete" });
  await Society.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
};
