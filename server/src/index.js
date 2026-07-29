const app = require("./app");
const { port } = require("./config/env");
const connectDb = require("./config/db");
const servicesRoute = require('./routes/services');
app.use('/api/services', servicesRoute);
const slotsRoute = require('./routes/slots');
app.use('/api/slots', slotsRoute);
const bookingsRoute = require('./routes/bookings');
app.use('/api/bookings', bookingsRoute);
const adminRoute = require('./routes/admin');
app.use('/api/admin', adminRoute);
const analyticsRoute = require('./routes/analytics');
app.use('/api/analytics', analyticsRoute);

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
