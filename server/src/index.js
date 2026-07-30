const app = require("./app");
const { port } = require("./config/env");
const connectDb = require("./config/db");

async function bootstrap() {
  await connectDb();

  app.listen(port, () => {
    console.log(`Sister Beauty API listening on port ${port}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start the server:", error);
  process.exit(1);
});
