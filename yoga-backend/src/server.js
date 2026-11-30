require("dotenv").config();
const http = require("http");
const connectDB = require("./config/db");
const app = require("./app");
const initSocket = require("./socket");

(async () => {
  await connectDB();
  const server = http.createServer(app);
  app.set("io", initSocket(server));
  const port = process.env.PORT || 5000;
  server.listen(port, () => console.log(`API running on http://localhost:${port}`));
})();
