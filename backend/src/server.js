import app from "./app.js";
import { config } from "./configs/config.js";
import connectDB from "./configs/database.js";
import { startKeepAlive } from "./modules/keep-alive/index.js";

const PORT = process.env.PORT || config.server.port || 5000;

const startServer = async () => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on port ${PORT}`);

    const keepAlive = startKeepAlive();
    if (!keepAlive.started) {
      console.log(`💤 Keep-alive not started: ${keepAlive.reason}`);
    }
  });

  await connectDB();
};

startServer();

