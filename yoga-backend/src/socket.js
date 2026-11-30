const { Server } = require("socket.io");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const Message = require("./models/Message");

const room = (ward) => `ward:${ward}`;

module.exports = function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL, credentials: true },
  });

  // Who is connecting? Same login cookie the REST API uses.
  io.use(async (socket, next) => {
    try {
      const token = cookie.parse(socket.handshake.headers.cookie || "").token;
      if (!token) return next(new Error("Not logged in"));
      const { id } = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(id);
      if (!user) return next(new Error("Not logged in"));
      if (user.role !== "admin" && user.status !== "approved")
        return next(new Error("Chat opens after admin approval"));
      socket.userId = user._id;
      next();
    } catch {
      next(new Error("Invalid session"));
    }
  });

  io.on("connection", (socket) => {
    let lastSent = 0;

    // Re-read the user each time so approval changes and ward changes apply immediately
    const allowedFor = async (ward) => {
      const u = await User.findById(socket.userId);
      const ok = u && (u.role === "admin" || (u.status === "approved" && u.ward === ward));
      return ok ? u : null;
    };

    socket.on("join", async (ward, ack) => {
      ward = Number(ward);
      if (!Number.isInteger(ward) || ward < 1 || !(await allowedFor(ward))) return ack?.({ error: "Not allowed" });
      for (const r of socket.rooms) if (r.startsWith("ward:")) socket.leave(r);
      socket.join(room(ward));
      ack?.({ ok: true });
    });

    socket.on("message", async (payload, ack) => {
      try {
        const ward = Number(payload?.ward);
        const text = String(payload?.text || "").trim();
        if (!text || text.length > 1000) return ack?.({ error: "Message must be 1 to 1000 characters" });
        if (Date.now() - lastSent < 500) return ack?.({ error: "You are sending too fast" });
        if (!socket.rooms.has(room(ward)) || !(await allowedFor(ward))) return ack?.({ error: "Not allowed" });
        lastSent = Date.now();

        const msg = await Message.create({ ward, sender: socket.userId, text });
        await msg.populate("sender", "firstName lastName photoUrl role");
        io.to(room(ward)).emit("message:new", msg);
        ack?.({ ok: true });
      } catch {
        ack?.({ error: "Message could not be sent" });
      }
    });
  });

  return io;
};
