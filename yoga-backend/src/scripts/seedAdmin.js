require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Society = require("../models/Society");

(async () => {
  await connectDB();
  const email = process.env.ADMIN_EMAIL.toLowerCase();
  if (await User.exists({ email })) {
    console.log("Admin already exists");
    return process.exit(0);
  }
  // the schema needs a ward/society, so the admin gets a placeholder one
  const society = await Society.findOneAndUpdate(
    { ward: 1, nameKey: "admin office" },
    { name: "Admin Office", ward: 1, nameKey: "admin office" },
    { upsert: true, new: true }
  );
  await User.create({
    firstName: "Admin",
    lastName: "User",
    email,
    passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
    ward: 1,
    society: society._id,
    photoUrl: "https://placehold.co/200x200?text=Admin",
    photoPublicId: "placeholder",
    role: "admin",
    status: "approved",
  });
  console.log("Admin created:", email);
  process.exit(0);
})();
