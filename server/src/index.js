const app = require("./app");
const env = require("./config/env");
const connectDb = require("./config/db");

async function bootstrap() {
  env.validate();
  await connectDb();

  app.listen(env.port, () => {
    console.log(`Sister Beauty API listening on port ${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start the server:", error);
  process.exit(1);
});
