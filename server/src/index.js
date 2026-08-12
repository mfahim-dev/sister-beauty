const app = require("./app");
const env = require("./config/env");
const connectDb = require("./config/db");
const { disconnectDb } = require("./config/db");

let server;
let shuttingDown = false;

async function shutdown(signal, exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received. Shutting down gracefully.`);

  const forceExitTimer = setTimeout(() => {
    console.error("Graceful shutdown timed out.");
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDb();
  clearTimeout(forceExitTimer);
  process.exit(exitCode);
}

async function bootstrap() {
  env.validate();
  await connectDb();

  server = app.listen(env.port, () => {
    console.log(`Sister Beauty API listening on port ${env.port}`);
  });
}

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error);
  shutdown("unhandledRejection", 1);
});
process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  shutdown("uncaughtException", 1);
});

bootstrap().catch((error) => {
  console.error("Failed to start the server:", error);
  process.exit(1);
});
